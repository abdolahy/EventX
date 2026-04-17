const EYE_SYMBOLS = ['[', ']', '.', '/', '?', '-', '+', '='];
const MOUTH_SYMBOLS = [',', '.', '/', '?', '-', '+', '=', ')', '(', '*', '&', '^', '%', '$'];

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pickSymbol(symbols: string[], hash: number, offset: number): string {
  return symbols[(hash >>> offset) % symbols.length];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateDefaultAvatarUrl(seed: string): string {
  const normalizedSeed = seed.trim().toLowerCase();
  const hash = hashSeed(normalizedSeed || 'user');

  const hue = hash % 360;
  const eye = pickSymbol(EYE_SYMBOLS, hash, 8);
  const mouth = pickSymbol(MOUTH_SYMBOLS, hash, 16);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="Generated profile icon"><rect width="128" height="128" rx="26" fill="hsl(${hue} 68% 52%)"/><circle cx="64" cy="64" r="48" fill="hsl(${(hue + 24) % 360} 72% 92%)"/><text x="45" y="56" text-anchor="middle" dominant-baseline="middle" font-size="22" font-family="monospace" fill="hsl(${hue} 30% 22%)">${escapeXml(eye)}</text><text x="83" y="56" text-anchor="middle" dominant-baseline="middle" font-size="22" font-family="monospace" fill="hsl(${hue} 30% 22%)">${escapeXml(eye)}</text><text x="64" y="82" text-anchor="middle" dominant-baseline="middle" font-size="26" font-family="monospace" fill="hsl(${hue} 30% 22%)">${escapeXml(mouth)}</text></svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
