import React from 'react';
import { ExternalLink } from 'lucide-react';

interface BrandLogoProps {
  showCompanyLink?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ showCompanyLink = true, size = 'md' }) => {
  const imgSize = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textClass = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="flex items-center gap-2.5">
      <div className="relative">
        <div className="relative p-1 bg-white border border-blue-100 rounded-xl shadow-xs overflow-hidden flex items-center justify-center">
          <img
            src="/logo.png"
            alt="VitaSyn Logo"
            className={`brand-mark ${imgSize} object-contain rounded-lg`}
          />
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-bold tracking-tight text-slate-900 ${textClass}`}>
            Vita<span className="text-blue-600">Syn</span>
          </span>
          <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
            Free AI
          </span>
        </div>

        {showCompanyLink && (
          <a
            href="https://vitasyn.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[11px] text-slate-700 hover:text-blue-700 transition-colors mt-0.5"
            title="VitaSyn Pvt Ltd"
          >
            <span>VitaSyn Pvt Ltd</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>
        )}
      </div>
    </div>
  );
};
