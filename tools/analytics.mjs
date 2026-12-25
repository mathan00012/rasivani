// Puts the Google Analytics tag (or takes it off) on every built page, so that one SITE.gaId switches it for the
// whole site, including pages no generator rewrites any more (old rasi palan days, one-off pages).
// Run by tools/daily.mjs at the end; on its own: node tools/analytics.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyticsHead } from './build.mjs';

const SKIP = new Set(['.git', '.github', 'node_modules', 'social', 'tools', 'functions', 'lib', 'content']);
const TAG = /\n?<script async id="rv-ga"[^>]*><\/script>/g;

export function stampAnalytics(root) {
  const want = analyticsHead();
  let changed = 0;
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(join(dir, e.name)); continue; }
      if (!e.name.endsWith('.html')) continue;
      const f = join(dir, e.name);
      const before = readFileSync(f, 'utf8');
      if (!before.includes('</head>')) continue;
      let after = before.replace(TAG, '');
      if (want) after = after.replace('</head>', `${want.replace(/^\n/, '')}\n</head>`);
      if (after !== before) { writeFileSync(f, after); changed++; }
    }
  };
  walk(root);
  return changed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = stampAnalytics(join(dirname(fileURLToPath(import.meta.url)), '..'));
  console.log(`Google Analytics tag ${analyticsHead() ? 'set' : 'removed'} on ${n} pages`);
}
