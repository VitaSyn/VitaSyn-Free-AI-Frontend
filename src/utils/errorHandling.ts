export function getServerErrorMessage(language: 'en' | 'ta'): string {
  return language === 'ta' ? 'சேவையகப் பிழை' : 'Server error';
}

export function getInternalErrorMessage(language: 'en' | 'ta'): string {
  return language === 'ta' ? 'உள் பிழை' : 'Internal error';
}

export function logClientError(context: string, error: unknown): void {
  console.error(`${context}:`, error);
}
