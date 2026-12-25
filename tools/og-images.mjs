// Draws one share card (1200x630 JPEG) per page into icons/og/<key>.jpg, from the page's own heading and
// description. Run after a build:  node tools/og-images.mjs        (only pages without a card)
//                                   node tools/og-images.mjs --all  (redraw every card)
// Needs Playwright with Chromium (npx playwright install chromium) and internet for the Google fonts.
// Then run the build again (node tools/daily.mjs) so the pages point at their new cards.
import { readFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ogKey, ogFile } from './og.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ALL = process.argv.includes('--all');
const LIMIT = Number((process.argv.find((a) => a.startsWith('--limit=')) || '').split('=')[1]) || Infinity;
const SKIP_DIRS = new Set(['.git', 'node_modules', 'functions', 'tools', 'content', 'lib', 'js', 'css', 'icons', 'images', 'social', '.github']);

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (!SKIP_DIRS.has(n)) walk(p, out); } else if (n.endsWith('.html')) out.push(relative(root, p));
  }
  return out;
}
const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const pick = (html, re) => { const m = html.match(re); return m ? decode(m[1]) : ''; };

const jobs = new Map();
for (const file of walk(root)) {
  const html = readFileSync(join(root, file), 'utf8');
  if (!html.includes('rel="canonical"') || /name="robots" content="noindex/.test(html)) continue;
  if (/rasi-palan\/[a-z]{2}\/\d{4}-\d{2}-\d{2}\.html$/.test(file)) continue; // dated pages use the language's daily card
  const key = ogKey(file);
  if (jobs.size >= LIMIT) break;
  if (jobs.has(key) || (!ALL && existsSync(join(root, ogFile(file))))) continue;
  const title = pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/) || pick(html, /<title>([\s\S]*?)<\/title>/).replace(/\s*\|\s*RasiVani\s*$/, '');
  if (!title) continue;
  jobs.set(key, {
    out: ogFile(file), title,
    // Daily palan pages change every day, so their card leaves out the dated description.
    desc: /^rasi-palan_[a-z]{2}(_|$)/.test(key) ? '' : pick(html, /<meta name="description" content="([^"]*)"/),
    kicker: pick((html.match(/<nav class="nav"[\s\S]*?<\/nav>/) || [''])[0], /<a [^>]*aria-current="page"[^>]*>([\s\S]*?)<\/a>/),
    lang: pick(html, /<html lang="([a-z]{2})"/) || 'en'
  });
}
console.log(`${jobs.size} cards to draw`);
if (!jobs.size) process.exit(0);

// createRequire also finds a globally installed Playwright (NODE_PATH), which a bare ESM import does not.
const { chromium } = createRequire(import.meta.url)('playwright');
const logo = `data:image/png;base64,${readFileSync(join(root, 'icons/icon-512.png')).toString('base64')}`;
const fonts = ['Mukta:wght@500;700;800', 'Noto+Sans+Tamil:wght@500;700;800', 'Noto+Sans+Telugu:wght@500;700;800', 'Noto+Sans+Kannada:wght@500;700;800',
  'Noto+Sans+Malayalam:wght@500;700;800', 'Noto+Sans+Bengali:wght@500;700;800', 'Noto+Sans+Gujarati:wght@500;700;800', 'Noto+Sans+Oriya:wght@500;700;800'];
const page0 = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts.map((f) => `family=${f}`).join('&')}&display=block">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;font-family:'Mukta','Noto Sans Tamil','Noto Sans Telugu','Noto Sans Kannada','Noto Sans Malayalam','Noto Sans Bengali','Noto Sans Gujarati','Noto Sans Oriya',sans-serif;
 background:radial-gradient(circle at 92% 8%,#43207a 0,transparent 45%),linear-gradient(160deg,#1d1b2e 0%,#2a1a5e 100%);color:#fff4df}
.ring{position:absolute;right:-90px;top:-90px;width:420px;height:420px;border-radius:50%;border:18px solid rgba(255,255,255,.09)}
.sun{position:absolute;right:66px;top:66px;width:108px;height:108px;border-radius:50%;background:#e08a3c}
.moon{position:absolute;right:36px;top:250px;width:40px;height:40px;border-radius:50%;background:#f5e8d6;opacity:.9}
.box{position:absolute;left:72px;top:64px;right:280px;bottom:132px;display:flex;flex-direction:column;justify-content:center;gap:18px}
.kicker{font-size:30px;font-weight:700;color:#f2a516;letter-spacing:.02em}
h1{font-size:64px;line-height:1.18;font-weight:800;color:#fff;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
p{font-size:28px;line-height:1.35;color:#d9c8f0;font-weight:500;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.foot{position:absolute;left:0;right:0;bottom:0;height:104px;background:#e08a3c;display:flex;align-items:center;gap:20px;padding:0 72px;color:#1d1b2e}
.foot img{width:64px;height:64px;border-radius:14px}
.foot b{font-size:44px;font-weight:800}
.foot span{margin-left:auto;font-size:28px;font-weight:700}
</style></head><body><div class="ring"></div><div class="sun"></div><div class="moon"></div>
<div class="box"><div class="kicker" id="k"></div><h1 id="t"></h1><p id="d"></p></div>
<div class="foot"><img src="${logo}" alt=""><b>rasivani.com</b><span>Free · இலவசம் · मुफ्त</span></div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(page0, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
let n = 0;
for (const j of jobs.values()) {
  await page.evaluate(({ title, desc, kicker, lang }) => {
    document.documentElement.lang = lang;
    document.getElementById('k').textContent = kicker;
    const t = document.getElementById('t'); t.textContent = title;
    let size = title.length > 70 ? 52 : title.length > 45 ? 58 : 64;
    t.style.fontSize = `${size}px`;
    while (t.scrollHeight > t.clientHeight + 2 && size > 40) { size -= 4; t.style.fontSize = `${size}px`; }
    document.getElementById('d').textContent = desc;
  }, j);
  await page.evaluate(() => document.fonts.ready);
  mkdirSync(dirname(join(root, j.out)), { recursive: true });
  await page.screenshot({ path: join(root, j.out), type: 'jpeg', quality: 78 });
  if (++n % 100 === 0) console.log(`${n} / ${jobs.size}`);
}
await browser.close();
console.log(`Drew ${n} cards into icons/og/`);
