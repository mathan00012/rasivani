// Checks every planet date the yearly and peyarchi pages show against the exact minute found by bisection.
// Run: node tools/check-transits.mjs   (exits with an error if a date is wrong or a padam maps to the wrong rasi)
// It reads only the engine (js/astro.js); importing tools/year.mjs would rebuild pages, so the scan is repeated here.
globalThis.window = globalThis;
await import('../js/astro.js');
const A = globalThis.Astro, H = 3600e3, DAY = 24 * H;
const sky = (ms) => { const d = new Date(ms + 5.5 * H); return Object.fromEntries(A.computeChart({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(), mm: d.getUTCMinutes(), tz: 5.5, lat: 13.0827, lon: 80.2707 }).planets.map((p) => [p.key, p])); };
const ist = (ms) => new Date(ms + 5.5 * H).toISOString().slice(0, 10);
let bad = 0;
// 1) all 108 padams
for (let s = 0; s < 27; s++) for (let p = 1; p <= 4; p++) {
  let got = A.rasiFromStarPada(s, p); if (typeof got === 'object') got = got.rasi ?? got.index;
  if (got !== Math.floor((s * 4 + p - 1) / 9)) { bad++; console.log('padam wrong', s, p); }
}
// 2) the dates written in social/peyarchi.json (built by tools/daily.mjs) must equal the exact IST date of each change
import { readFileSync } from 'node:fs';
const pey = JSON.parse(readFileSync(new URL('../social/peyarchi.json', import.meta.url)));
const exact = (planet, rasi, fromIso) => { // first moment at or after fromIso - 3 days when the planet is in rasi
  let t = Date.parse(fromIso + 'T00:00:00Z') - 3 * DAY;
  while (sky(t)[planet].rasi === rasi) t -= DAY;
  for (let i = 0; i < 20; i++, t += DAY) if (sky(t + DAY)[planet].rasi === rasi) { let a = t, b = t + DAY; while (b - a > 60e3) { const m = (a + b) / 2; if (sky(m)[planet].rasi === rasi) b = m; else a = m; } return ist(b); }
  return null;
};
for (const p of pey) {
  const checks = [[p.to, p.date]];
  if (p.back) checks.push([p.back.rasi, p.back.date]);
  if (p.next) checks.push([p.next.rasi, p.next.date]);
  if (p.again) checks.push([p.to, p.again]);
  for (const [rasi, date] of checks) { const e = exact(p.planet, rasi, date); if (e !== date) { bad++; console.log(`${p.planet} -> ${rasi}: page ${date}, exact ${e}`); } }
}
console.log(bad ? `${bad} problem(s)` : 'transit dates and 108 padams OK');
process.exit(bad ? 1 : 0);
