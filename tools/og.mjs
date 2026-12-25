// Share images: every page gets its own 1200x630 card (icons/og/<key>.jpg) with its title on it, so a link posted on
// WhatsApp, Facebook, X or Pinterest shows what the page is about instead of the same logo for every page.
// The cards are drawn by tools/og-images.mjs (needs Playwright, run on a PC or in a cloud session, not in the nightly job).
// A page without a card yet falls back to icons/og.png, so new pages never break.
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const url = 'https://rasivani.com';

// Dated daily pages (rasi-palan/ta/2026-12-25.html) share their language's daily rasi palan card.
export function ogKey(file) {
  let p = String(file).replace(/^\/+/, '').replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
  p = p.replace(/^(rasi-palan\/[a-z]{2})\/\d{4}-\d{2}-\d{2}$/, '$1/');
  return p.replace(/\/+$/, '').replace(/\//g, '_') || 'home';
}

export const ogFile = (file) => `icons/og/${ogKey(file)}.jpg`;

export function ogImage(file) {
  const f = ogFile(file);
  return existsSync(join(root, f)) ? { url: `${url}/${f}`, w: 1200, h: 630 } : { url: `${url}/icons/og.png`, w: 1200, h: 630 };
}
