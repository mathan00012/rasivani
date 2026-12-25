// Hindi festival section, built by tools/daily.mjs (or alone: node tools/hifest.mjs):
//   festivals/hi/                     hub
//   festivals/hi/maha-shivratri/      Phalguna (purnimanta) krishna chaturdashi holding at nishita: tithi, nishita, 4 prahar, parana
//   festivals/hi/holi/                Phalguna purnima: bhadra, Holika Dahan (pradosh, Dharmasindhu 3-prahar rule), Dhulandi
//   festivals/hi/chaitra-navratri/    Chaitra shukla pratipada to navami: ghatasthapana, 9-day table, ashtami, Ram Navami madhyahna
// Every time comes from the site's engine (tools/calendar.mjs on js/astro.js) for New Delhi. Text: content/hifest/hi.mjs.
// The Tamil and Telugu festival pages are in tools/pages.mjs (lunar calendar of the south, Chennai / Hyderabad times).
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, toolHref } from './build.mjs';
import { yearPage } from './year.mjs';
import * as C from './calendar.mjs';
import T_HI from '../content/hifest/hi.mjs';

const { I18N } = globalThis;
const L = 'hi', U = T_HI, DELHI = [28.6139, 77.209];
const H = 3600e3, DAY = 864e5;
export const HIFEST_SLUGS = ['maha-shivratri', 'holi', 'chaitra-navratri'];
const RASI_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
const PAIR = { 'maha-shivratri': { ta: 'festivals/ta/maha-shivaratri/', te: 'festivals/te/maha-shivaratri/' } };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
const addIso = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const fmt = (d, o) => new Intl.DateTimeFormat('hi-IN', { timeZone: 'UTC', ...o }).format(new Date(d + 'T00:00:00Z'));
const longDate = (d) => fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = (d) => fmt(d, { day: 'numeric', month: 'long' });
const block = (h, inner) => `<section class="block"><h2 class="h3">${esc(h)}</h2>${inner}</section>`;
const tableRows = (rows) => `<div class="table-wrap"><table><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>`;
const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([name, href], i) => (i < items.length - 1 ? `<a href="${href}">${esc(name)}</a>` : `<span>${esc(name)}</span>`)).join(' › ')}</nav>`;
const crumbsLd = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const faqLd = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// sun times of a day as UTC ms
function sunMs(iso) { const s = C.sun(iso, ...DELHI); const d0 = C.dayStart(iso); return { rise: d0 + s.rise * H, set: d0 + s.set * H, kalam: s.kalam, d0 }; }
// "शाम 6:33", with the day added when it is not the reference day
function tm(ms, ref) {
  const p = C.istParts(ms), h = p.hh, part = h >= 4 && h < 12 ? 'm' : h < 16 && h >= 12 ? 'n' : h >= 16 && h < 19 ? 'e' : 'r';
  const t = `${U.ampm[part]} ${(h % 12) || 12}:${String(p.mi).padStart(2, '0')}`;
  return ref && p.iso !== ref ? `${t} (${shortDate(p.iso)})` : t;
}
const range = (a, b, ref) => (C.istParts(a).iso === C.istParts(b).iso ? `${tm(a)} से ${tm(b, ref)}` : `${tm(a, ref)} से ${tm(b, ref)}`);
const spanText = (s) => `${shortDate(C.istParts(s.start).iso)} ${tm(s.start)} से ${shortDate(C.istParts(s.end).iso)} ${tm(s.end)}`;
const tithiAt = (ms) => C.tithiSpans(ms - 2 * DAY, ms + 2 * DAY, [...Array(30).keys()]).find((s) => s.start <= ms && ms < s.end);
const moonAt = (ms) => C.moonRasiSpans(ms - DAY, ms + DAY, [...Array(12).keys()]).find((s) => s.start <= ms && ms < s.end).rasi;
const spansIn = (y, t, month) => C.tithiSpans(C.dayStart(`${y}-01-10`), C.dayStart(`${y}-05-10`), [t]).filter((s) => C.lunarMonth((s.start + s.end) / 2).index === month && !C.lunarMonth((s.start + s.end) / 2).adhika);

function shivratri(y) {
  const s = spansIn(y, 28, 10)[0];
  for (let d = C.istParts(s.start - DAY).iso; C.dayStart(d) < s.end; d = addIso(d, 1)) {
    const a = sunMs(d), b = sunMs(addIso(d, 1)), m = (b.rise - a.set) / 15, n0 = a.set + 7 * m, n1 = n0 + m;
    if (s.start < n1 && s.end > n0) {
      const q = (b.rise - a.set) / 4, next = addIso(d, 1);
      return { day: d, rows: { tithi: spanText(s), nishita: range(n0, n1, d), p1: range(a.set, a.set + q, d), p2: range(a.set + q, a.set + 2 * q, d), p3: range(a.set + 2 * q, a.set + 3 * q, d), p4: range(a.set + 3 * q, b.rise, d),
        parana: `${shortDate(next)}, ${range(b.rise, Math.max(b.rise + H, Math.min(s.end, b.set)), next)}`, sun: `${tm(a.rise)} / ${tm(a.set)}` } };
    }
  }
}

function holi(y) {
  const s = spansIn(y, 14, 11)[0], bhadraEnd = s.start + (s.end - s.start) / 2;
  let d1 = C.istParts(s.start).iso; if (s.start > sunMs(d1).set + 2.4 * H) d1 = addIso(d1, 1);
  const d2 = addIso(d1, 1), b = sunMs(d2);
  const second = s.end > b.rise + 3 * (b.set - b.rise) / 4;
  const day = second ? d2 : d1, a = sunMs(day);
  const from = second ? a.set : Math.max(a.set, bhadraEnd);
  const holiDay = addIso(day, 1);
  return { day, holi: holiDay, second, first: d1, rows: { purnima: spanText(s), bhadra: `${shortDate(C.istParts(s.start).iso)} ${tm(s.start)} से ${shortDate(C.istParts(bhadraEnd).iso)} ${tm(bhadraEnd)}`,
    dahan: `${shortDate(day)}, ${range(from, a.set + 2.4 * H, day)}`, holi: longDate(holiDay), sun: `${tm(a.rise)} / ${tm(a.set)}` } };
}

function navratri(y) {
  const s = spansIn(y, 0, 0)[0];
  let day = C.istParts(s.start).iso; if (sunMs(day).rise < s.start) day = addIso(day, 1);
  const a = sunMs(day), third = (a.set - a.rise) / 3;
  const days = [...Array(9).keys()].map((i) => { const d = addIso(day, i), r = sunMs(d).rise; return { d, t: tithiAt(r).tithi, moon: moonAt(r) }; });
  const ashtami = days.find((x) => x.t === 7)?.d || addIso(day, 7);
  const nav = spansIn(y, 8, 0)[0];
  let navami = null, madhya = '';
  for (let d = C.istParts(nav.start).iso; C.dayStart(d) < nav.end; d = addIso(d, 1)) {
    const z = sunMs(d), part = (z.set - z.rise) / 5, m0 = z.rise + 2 * part, m1 = z.rise + 3 * part;
    if (nav.start < m1 && nav.end > m0) { navami = d; madhya = range(Math.max(m0, nav.start), Math.min(m1, nav.end), d); break; }
  }
  const rk = a.kalam.rahu.map((h) => a.d0 + h * H);
  return { day, navami, ashtami, days, rows: { pratipada: spanText(s), ghata: `${shortDate(day)}, ${range(Math.max(a.rise, s.start), Math.min(a.rise + third, s.end), day)}`, rahu: range(rk[0], rk[1], day),
    ashtami: longDate(ashtami), navami: longDate(navami), madhya, dashami: longDate(addIso(navami, 1)) } };
}

const DATA = { 'maha-shivratri': shivratri, holi, 'chaitra-navratri': navratri };
export function hiFestData(y) { return Object.fromEntries(HIFEST_SLUGS.map((k) => [k, DATA[k](y)])); }

function festPage(slug, f, y) {
  const F = U.fest[slug], T = I18N.TERMS[L];
  const vars = { year: y, date: longDate(f.day), short: shortDate(f.day), holi: f.holi ? longDate(f.holi) : '', navami: f.navami ? longDate(f.navami) : '', first: f.first ? shortDate(f.first) : '', ...f.rows };
  const title = fill(F.title, vars), description = fill(F.desc, vars), h1 = fill(F.h1, vars);
  const rows = [[U.date, longDate(f.day)], ...Object.entries(F.rows).filter(([k]) => f.rows[k]).map(([k, label]) => [label, f.rows[k]])];
  let extra = '';
  if (slug === 'holi') extra = `<p>${esc(fill(f.second ? F.rule_second : F.rule_first, vars))}</p>`;
  let days = '';
  if (f.days) days = block(F.days_h, `<div class="table-wrap"><table><thead><tr>${F.days_cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${f.days.map((x, i) => `<tr><th scope="row">${esc(shortDate(x.d))}</th><td>${esc(F.goddess[i])}</td><td>${esc(F.tithi[x.t] || '')}</td><td>${esc(T.rasi[x.moon])}</td></tr>`).join('')}</tbody></table></div>`);
  const rasi = slug === 'holi'
    ? `<p>${esc(F.rasi_intro)}</p><div class="table-wrap"><table><tbody>${T.rasi.map((n, r) => `<tr><th scope="row"><a href="rasi/${L}/${['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrischika', 'dhanu', 'makara', 'kumbha', 'meena'][r]}/">${esc(n)}</a></th><td>${esc(F.colors[RASI_LORD[r]])} (${esc(T.planet[RASI_LORD[r]])})</td></tr>`).join('')}</tbody></table></div>`
    : `<div class="table-wrap"><table><tbody>${T.rasi.map((n, r) => `<tr><th scope="row">${esc(n)}</th><td>${esc(F.rasi[r])}</td></tr>`).join('')}</tbody></table></div>`;
  const faq = F.faq.map(([q, a]) => [fill(q, vars), fill(a, vars)]);
  const file = `festivals/${L}/${slug}/index.html`, url = `${SITE.url}/festivals/${L}/${slug}/`;
  const body = `${crumbs([[SITE.name, toolHref(L, 'index.html')], [U.hub, `festivals/${L}/`], [h1]])}
<section class="hero sign-hero" style="grid-template-columns:1fr"><div>
  <p class="sign-glyph" aria-hidden="true">✹︎</p>
  <h1>${esc(h1)}</h1>
  <p class="lede"><strong>${esc(longDate(f.day))}</strong></p>
  <p class="lede">${esc(fill(F.lede, vars))}</p>
</div></section>
<div class="sign-layout">
<article class="sign-main">
  <section class="block">${tableRows(rows)}${extra}<p class="note">${esc(U.city_note)}</p></section>
  ${days}
  ${F.body.map(([h, t]) => block(h, `<p>${esc(fill(t, vars))}</p>`)).join('\n  ')}
  <div class="ad-slot" data-ad="fest-mid"></div>
  ${block(U.rasi_h, rasi)}
  ${block(U.faq_h, faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''))}
  <aside class="guide-cta"><p>${esc(I18N.UI[L].panchang_sub)}</p><a class="btn" href="${toolHref(L, 'panchangam.html')}">${esc(I18N.UI[L].nav_panchang)}</a></aside>
</article>
<aside class="sign-side">
  <nav class="panel sign-list" aria-label="${esc(fill(U.festivals, vars))}"><h2>${esc(fill(U.festivals, vars))}</h2><ul style="grid-template-columns:1fr">${HIFEST_SLUGS.map((s) => `<li><a href="festivals/${L}/${s}/"${s === slug ? ' aria-current="page"' : ''}>${esc(fill(U.fest[s].h1, vars))}</a></li>`).join('')}<li><a href="festivals/${L}/">${esc(U.hub)}</a></li></ul></nav>
  <nav class="panel sign-list" aria-label="${esc(U.links_h)}"><h2>${esc(U.links_h)}</h2><ul style="grid-template-columns:1fr">${U.links.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul></nav>
</aside>
</div>`;
  const graph = [
    { '@type': 'Event', name: h1, startDate: f.day, endDate: f.holi || f.navami || f.day, eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'Place', name: 'India', address: { '@type': 'PostalAddress', addressCountry: 'IN' } }, description, inLanguage: L, organizer: { '@type': 'Organization', name: SITE.name, url: SITE.url }, image: `${SITE.url}/icons/og.png` },
    crumbsLd([[SITE.name, `${SITE.url}/hi/`], [U.hub, `${SITE.url}/festivals/${L}/`], [h1, url]]), faqLd(faq)
  ];
  const pair = { hi: `festivals/${L}/${slug}/`, ...(PAIR[slug] || {}) };
  const alt = Object.entries(pair).map(([l, p]) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${p}">`).join('');
  return { file, url, html: yearPage({ lang: L, file, title, description, body, ld: { '@context': 'https://schema.org', '@graph': graph }, keywords: `${h1}, ${slug.replace(/-/g, ' ')} ${y}, ${h1} तारीख, ${h1} मुहूर्त`, alt, langMap: pair }) };
}

function hubPage(data, y) {
  const vars = { year: y };
  const file = `festivals/${L}/index.html`, url = `${SITE.url}/festivals/${L}/`, title = fill(U.hub_title, vars), description = fill(U.hub_desc, vars);
  const body = `${crumbs([[SITE.name, toolHref(L, 'index.html')], [U.hub]])}
<section class="hero sign-hero" style="grid-template-columns:1fr"><div><h1>${esc(title)}</h1><p class="lede">${esc(U.hub_lede)}</p></div></section>
${block(fill(U.festivals, vars), `<ul class="guide-list">${HIFEST_SLUGS.map((s) => `<li class="guide-card"><a href="festivals/${L}/${s}/"><strong>${esc(fill(U.fest[s].h1, vars))}</strong><span>${esc(longDate(data[s].day))}</span></a></li>`).join('')}</ul>`)}
${block(U.links_h, `<ul class="guide-list">${U.links.map(([h, t]) => `<li class="guide-card"><a href="${h}"><strong>${esc(t)}</strong></a></li>`).join('')}</ul>`)}
<p class="note">${esc(U.city_note)}</p>`;
  const pair = { hi: 'festivals/hi/', ta: 'festivals/ta/', te: 'festivals/te/' };
  const alt = Object.entries(pair).map(([l, p]) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${p}">`).join('');
  return { file, url, html: yearPage({ lang: L, file, title, description, body, ld: { '@context': 'https://schema.org', '@graph': [crumbsLd([[SITE.name, `${SITE.url}/hi/`], [U.hub, url]])] }, keywords: `हिंदू त्योहार ${y}, त्योहार ${y} तारीख, महाशिवरात्रि ${y}, होली ${y}, चैत्र नवरात्रि ${y}`, alt, langMap: pair }) };
}

// Festival year: the next spring whose Chaitra Navratri has not passed yet
export function buildHiFest(root, today) {
  let y = Number(today.slice(0, 4)); if (navratri(y).navami < today) y += 1;
  const data = hiFestData(y), urls = [];
  const out = (p) => { mkdirSync(join(root, p.file, '..'), { recursive: true }); writeFileSync(join(root, p.file), p.html); urls.push([p.url, today]); };
  out(hubPage(data, y));
  for (const s of HIFEST_SLUGS) out(festPage(s, data[s], y));
  return urls;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const today = process.argv[2] || new Date(Date.now() + 5.5 * H).toISOString().slice(0, 10);
  console.log(JSON.stringify(hiFestData(2027), null, 1));
  console.log(buildHiFest(root, today).length, 'Hindi festival pages');
}
