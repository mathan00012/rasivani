// Puts the phone tab bar (phoneNav in tools/build.mjs) on built pages that no generator rewrites any more, such as
// the old dated rasi palan days. Pages built by layout() already have it. Also moves those old pages from
// <base href="../../"> to <base href="/">: opened with a trailing slash, the relative base doubled their links
// (/rasi-palan/rasi-palan/ta seen in Cloudflare, Dec 2026).
// Run by tools/daily.mjs at the end (importing build.mjs rebuilds pages and a short sitemap, so run daily.mjs, not this alone).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { phoneNav } from './build.mjs';

const SKIP = new Set(['.git', '.github', 'node_modules', 'social', 'tools', 'functions', 'lib', 'content']);
const OLD = /\n<nav class="mnav" aria-label="Menu" data-stamped>[\s\S]*?<\/nav>\n<script>[\s\S]*?<\/script>/;

export function stampPhoneNav(root) {
  const I18N = globalThis.I18N || globalThis.window.I18N, CODES = new Set(I18N.LANGS.map((l) => l.code));
  const langLinks = I18N.LANGS.map((l) => `<a href="rasi-palan/${l.code}/" hreflang="${l.code}" lang="${l.code}">${l.name}</a>`).join('');
  let changed = 0;
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(join(dir, e.name)); continue; }
      if (!e.name.endsWith('.html')) continue;
      const f = join(dir, e.name);
      const before = readFileSync(f, 'utf8');
      if (!before.includes('class="site-head"') || !before.includes('</footer>')) continue;
      if (before.includes('<nav class="mnav"') && !before.includes('class="mnav" aria-label="Menu" data-stamped')) continue;   // built by layout()
      const m = before.match(/<body[^>]*\bdata-lang="([a-z]{2})"/), pm = before.match(/<body[^>]*\bdata-page="([a-z]+)"/);
      const lang = m && CODES.has(m[1]) ? m[1] : 'en';
      let after = before.replace(OLD, '').replace('<base href="../../">', '<base href="/">');
      after = after.replace('</footer>', `</footer>\n${phoneNav(lang, pm ? pm[1] : '', langLinks, true)}`);
      if (after !== before) { writeFileSync(f, after); changed++; }
    }
  };
  walk(root);
  return changed;
}

