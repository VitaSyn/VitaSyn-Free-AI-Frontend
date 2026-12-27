import { authenticatedFetch } from '../api/authenticatedFetch';

const MAX_REPORT_HTML_BYTES = 1_200_000;

function getReportStyles(): string {
  return Array.from(document.styleSheets)
    .filter((sheet) => {
      if (!sheet.href) return true;
      return new URL(sheet.href, window.location.href).origin === window.location.origin;
    })
    .flatMap((sheet) => Array.from(sheet.cssRules, (rule) => rule.cssText))
    .join('\n');
}

function createReportHtml(element: HTMLElement): string {
  const clonedContainer = element.cloneNode(true) as HTMLElement;
  const report = clonedContainer.matches('[data-pdf-report]')
    ? clonedContainer
    : clonedContainer.querySelector<HTMLElement>('[data-pdf-report]');
  if (!report) throw new Error('Could not find the report content to export.');

  report.querySelectorAll('[data-pdf-ignore]').forEach((item) => item.remove());
  report.querySelectorAll('script, iframe, object, embed, link, base').forEach((item) => item.remove());
  report.querySelectorAll<HTMLElement>('.truncate, [class*="line-clamp-"]').forEach((child) => {
    child.style.setProperty('white-space', 'normal', 'important');
    child.style.setProperty('overflow', 'visible', 'important');
    child.style.setProperty('text-overflow', 'clip', 'important');
    child.style.setProperty('-webkit-line-clamp', 'unset', 'important');
  });
  report.querySelectorAll<HTMLElement | SVGElement>('*').forEach((child) => {
    for (const attribute of Array.from(child.attributes)) {
      if (attribute.name.toLowerCase().startsWith('on') || attribute.name === 'srcdoc') {
        child.removeAttribute(attribute.name);
      }
    }
  });

  report.classList.add('pdf-export-root');
  Object.assign(report.style, {
    position: 'static',
    left: 'auto',
    top: 'auto',
    width: '680px',
    maxWidth: 'none',
    height: 'auto',
    maxHeight: 'none',
    overflow: 'visible',
    padding: '32px',
    margin: '0 auto',
    backgroundColor: '#ffffff',
    color: '#111827',
    border: '0',
    borderRadius: '0',
    boxShadow: 'none',
    boxSizing: 'border-box',
  });

  const language = document.documentElement.lang === 'ta' ? 'ta' : 'en';
  const html = `<!doctype html>
    <html lang="${language}">
      <head>
        <meta charset="utf-8">
        <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; font-src data:;">
        <style>
          ${getReportStyles()}
          @page { size: A4; margin: 12mm; }
          html, body { width: 100%; margin: 0; padding: 0; background: #fff !important; }
          body { display: block !important; color: #111827; }
          .pdf-export-root {
            width: 680px !important;
            max-width: none !important;
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            position: static !important;
            margin: 0 auto !important;
            box-shadow: none !important;
          }
          [data-pdf-report] img, [data-pdf-report] svg { max-width: 100%; }
          [data-pdf-report] h1, [data-pdf-report] h2, [data-pdf-report] h3,
          [data-pdf-report] h4, [data-pdf-report] h5, [data-pdf-report] h6 {
            break-after: avoid;
            page-break-after: avoid;
          }
          [data-pdf-report] [data-pdf-answers],
          [data-pdf-report] [data-pdf-answers-grid] > * {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          * { box-sizing: border-box; }
        </style>
      </head>
      <body>${report.outerHTML}</body>
    </html>`;

  if (new TextEncoder().encode(html).length > MAX_REPORT_HTML_BYTES) {
    throw new Error('This report is too large to export as a PDF.');
  }
  return html;
}

function downloadBlob(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');
  downloadLink.href = objectUrl;
  downloadLink.download = `${filename}.pdf`;
  downloadLink.hidden = true;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
}

export async function downloadReportPdf(
  element: HTMLElement,
  filename: string,
  apiUrl: string,
  token: string | null
) {
  if (!token) throw new Error('Please sign in again before exporting this report.');

  const safeFilename = Array.from(filename, (character) => (
    /[<>:"/\\|?*]/.test(character) || character.charCodeAt(0) < 32 ? '-' : character
  )).join('')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'assessment-report';
  const html = createReportHtml(element);
  const response = await authenticatedFetch(apiUrl, `${apiUrl}/api/reports/pdf`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ html }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null) as { message?: string } | null;
    throw new Error(error?.message || 'Could not generate the PDF. Please try again.');
  }

  const pdfBlob = await response.blob();
  const signature = new Uint8Array(await pdfBlob.slice(0, 5).arrayBuffer());
  if (new TextDecoder().decode(signature) !== '%PDF-') {
    throw new Error('PDF generation did not return a valid document.');
  }
  downloadBlob(pdfBlob, safeFilename);
}
