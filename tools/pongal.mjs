// Pongal / Makara Sankranti rasi palan pages, built by tools/daily.mjs (or alone: node tools/pongal.mjs):
//   pongal-rasi-palan-<year>/ta/            Tamil hub: festival days, Pongal-day kalam, 12 rasi table, luckiest rasis
//   sankranti-rasi-phalalu-<year>/te/       Telugu, the same
//   makar-sankranti-rashifal-<year>/hi/     Hindi, the same
//   .../<rasi>/                             one page per Moon sign for the month the Sun is in Makara
// Everything is computed with the site's engine (js/astro.js via tools/calendar.mjs): the Sankranti moment, the
// festival day (Sun enters before or after sunset), Moon spans (chandrashtamam), planet houses from the Moon sign.
// Readings: classical gochara counted from the Moon sign. Text: content/pongal/<lang>.mjs.
import { writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, toolHref } from './build.mjs';
import { YEAR_TXT, RASI_SLUG, yearPage } from './year.mjs';
import * as C from './calendar.mjs';

const { Astro: A, I18N } = globalThis;
export const PONGAL_LANGS = ['ta', 'te', 'hi'];
export const PONGAL_YEARS = [2027];
const TXT = {};
for (const l of PONGAL_LANGS) TXT[l] = (await import(`../content/pongal/${l}.mjs`)).default;
const CITY = { ta: [13.0827, 80.2707], te: [17.385, 78.4867], hi: [28.6139, 77.209] }; // Chennai, Hyderabad, New Delhi
const FEST = { ta: 'festivals/ta/pongal/', te: 'festivals/te/sankranti/' };
const H = 3600e3, DAY = 864e5;
// classical gochara: good houses counted from the Moon sign
const GOOD = { sun: [3, 6, 10, 11], mars: [3, 6, 11], mercury: [2, 4, 6, 8, 10, 11], jupiter: [2, 5, 7, 9, 11], venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], saturn: [3, 6, 11], rahu: [3, 6, 11], ketu: [3, 6, 11] };
const WEIGHT = { sun: 2, jupiter: 1.5, saturn: 1, mars: 1, venus: 0.5, mercury: 0.5 }; // the Sun leads: it is the Sun's month
const MOON_GOOD = [1, 3, 6, 7, 10, 11];
const RASI_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
const LORD_COLOR = { sun: 2, moon: 0, mars: 1, mercury: 3, jupiter: 4, venus: 0, saturn: 5 };
const SHOWN = ['mars', 'mercury', 'venus', 'jupiter', 'saturn', 'rahu', 'ketu'];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const house = (planetRasi, moonRasi) => ((planetRasi - moonRasi + 12) % 12) + 1;
const addIso = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const fmt = (lang, d, o) => new Intl.DateTimeFormat(`${lang}-IN`, { timeZone: 'UTC', ...o }).format(new Date(d + 'T00:00:00Z'));
const dateText = (lang, d) => fmt(lang, d, { day: 'numeric', month: 'long', year: 'numeric' });
const dayText = (lang, d) => fmt(lang, d, { weekday: 'long', day: 'numeric', month: 'long' });
const pad = (n) => String(n).padStart(2, '0');
const hhmm = (h) => { if (h == null) return '–'; let a = Math.floor(h), b = Math.round((h - a) * 60); if (b === 60) { a += 1; b = 0; } return `${pad(a)}:${pad(b)}`; };
const moment = (lang, ms) => { const p = C.istParts(ms); return `${fmt(lang, p.iso, { day: 'numeric', month: 'long' })} ${p.hm}`; };
const ldScript = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const block = (h, inner) => `<section class="block"><h2 class="h3">${esc(h)}</h2>${inner}</section>`;

const hubPath = (lang, y) => `${TXT[lang].dir}-${y}/${lang}/`;
const rasiPath = (lang, y, r) => `${hubPath(lang, y)}${RASI_SLUG[r]}/`;
const alternates = (path) => PONGAL_LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${path(l)}">`).join('');
const langMap = (path) => Object.fromEntries(PONGAL_LANGS.map((l) => [l, path(l)]));
function writePage(root, file, html) { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), html); }

// ---- the month: Sankranti moment, festival day per city, planets on the festival day and after Jupiter's step back
const skyCache = {};
export function pongalSky(year, lang) {
  const key = `${year}|${lang}`;
  if (skyCache[key]) return skyCache[key];
  const [lat, lon] = CITY[lang];
  const ss = C.sankrantis(C.dayStart(`${year}-01-01`), C.dayStart(`${year}-03-01`));
  const mk = ss.find((s) => s.rasi === 9), next = ss.find((s) => s.rasi === 10);
  const iso = C.istParts(mk.ms).iso, sunOn = C.sun(iso, lat, lon);
  const day = mk.ms < C.dayStart(iso) + (sunOn.set ?? 18) * H ? iso : addIso(iso, 1); // after sunset: the next day
  const end = C.istParts(next.ms).iso;
  // planets each day at noon IST from the festival day to the end of the month
  const days = [];
  for (let d = day; d < end; d = addIso(d, 1)) {
    const [y, m, dd] = d.split('-').map(Number);
    const c = A.computeChart({ y, m, d: dd, hh: 12, mm: 0, tz: 5.5, lat, lon });
    days.push({ d, P: Object.fromEntries(c.planets.map((p) => [p.key, { rasi: p.rasi, retro: !!p.retro }])) });
  }
  // planet sign spans inside the month: { planet: [{ rasi, from, to, retro }] }
  const spans = {};
  for (const k of ['mars', 'mercury', 'venus', 'jupiter', 'saturn', 'rahu', 'ketu']) {
    const s = [];
    for (const { d, P } of days) { const last = s[s.length - 1]; if (last && last.rasi === P[k].rasi) { last.to = d; last.retro = last.retro || P[k].retro; } else s.push({ rasi: P[k].rasi, from: d, to: d, retro: P[k].retro }); }
    spans[k] = s;
  }
  const s = C.sun(day, lat, lon);
  const rise = C.dayStart(day) + (s.rise ?? 6) * H;
  const moonAt = C.at(rise, lat, lon);
  const moonSpans = C.moonRasiSpans(C.dayStart(day), C.dayStart(end) + DAY, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  const moonDay = moonSpans.find((x) => x.start <= rise && x.end > rise);
  skyCache[key] = { year, lang, sankranti: mk.ms, day, end, spans, kalam: s.kalam, rise: s.rise, moonRasi: moonAt.moonRasi, moonStar: moonAt.nakshatra.index, moonDay, moonSpans };
  return skyCache[key];
}

function readings(sky, r) {
  const T = I18N.TERMS[sky.lang];
  const len = (x) => (Date.parse(x.to) - Date.parse(x.from)) / DAY + 1;
  const total = len({ from: sky.day, to: addIso(sky.end, -1) });
  let pts = 0, max = 0;
  const g = (k, h) => (GOOD[k].includes(h) ? 1 : 0);
  pts += WEIGHT.sun * g('sun', house(9, r)); max += WEIGHT.sun;
  for (const k of ['jupiter', 'saturn', 'mars', 'venus', 'mercury']) { max += WEIGHT[k]; pts += WEIGHT[k] * sky.spans[k].reduce((a, s) => a + g(k, house(s.rasi, r)) * len(s) / total, 0); }
  const score = Math.max(2, Math.min(5, Math.round(0.6 + (pts / max) * 6.5)));
  const rows = SHOWN.flatMap((k) => sky.spans[k].map((s) => ({ k, s, h: house(s.rasi, r), good: GOOD[k].includes(house(s.rasi, r)), name: T.planet[k] })));
  const jupLast = sky.spans.jupiter[sky.spans.jupiter.length - 1];
  const chandra = sky.moonSpans.filter((m) => m.rasi === (r + 7) % 12);
  const moonH = house(sky.moonRasi, r);
  return { score, v: score >= 4 ? 'good' : score <= 2 ? 'hard' : 'mixed', sh: house(9, r), sunGood: GOOD.sun.includes(house(9, r)), rows, jup: jupLast, jh: house(jupLast.rasi, r), sat: house(sky.spans.saturn[0].rasi, r), chandra, moonH, moonBad: moonH === 8, moonGood: MOON_GOOD.includes(moonH) };
}

function vars(lang, sky) {
  const jupBack = sky.spans.jupiter.length > 1 ? sky.spans.jupiter[sky.spans.jupiter.length - 1].from : sky.day;
  return { year: sky.year, date: dateText(lang, sky.day), sank: moment(lang, sky.sankranti), end: dateText(lang, addIso(sky.end, -1)), bhogi: dateText(lang, addIso(sky.day, -1)), mattu: dateText(lang, addIso(sky.day, 1)), jdate: dateText(lang, jupBack) };
}

function chandraText(lang, x) {
  const U = TXT[lang];
  return x.chandra.map((m) => fill(U.chandra_line, { from: moment(lang, m.start), to: moment(lang, m.end) })).join('; ');
}

function rasiPage(lang, sky, r) {
  const U = TXT[lang], Y = YEAR_TXT[lang], T = I18N.TERMS[lang];
  const x = readings(sky, r), v = vars(lang, sky), name = T.rasi[r], ord = Y.ord;
  const o = { ...v, rasi: name, rasi_en: U.rasi_en[r], sh: ord[x.sh - 1] };
  const file = `${rasiPath(lang, sky.year, r)}index.html`, url = `${SITE.url}/${rasiPath(lang, sky.year, r)}`;
  const title = fill(U.title, o), description = fill(U.desc, o);
  const chandra = chandraText(lang, x);
  const faq = U.faq.map(([q, a]) => [fill(q, o), fill(a, { ...o, verdict: U.verdict[x.v], sun: U.sun[x.sh - 1], chandra: chandra || '–' })]);
  const planetRows = x.rows.map((p) => `<tr><th scope="row">${esc(p.name)}${p.s.retro ? ' (R)' : ''}</th><td>${esc(T.rasi[p.s.rasi])} · ${esc(ord[p.h - 1])}${sky.spans[p.k].length > 1 ? `<br><small>${esc(fmt(lang, p.s.from, { day: 'numeric', month: 'short' }))} – ${esc(fmt(lang, p.s.to, { day: 'numeric', month: 'short' }))}</small>` : ''}</td><td>${p.good ? `✓ ${esc(U.good)}` : `! ${esc(U.caution)}`}</td></tr>`).join('');
  const moonText = x.moonBad ? fill(U.moon_bad, { n: ord[x.moonH - 1], until: sky.moonDay ? moment(lang, sky.moonDay.end) : '' }) : fill(x.moonGood ? U.moon_good : U.moon_ok, { n: ord[x.moonH - 1] });
  const color = U.colors[LORD_COLOR[RASI_LORD[r]]];
  const others = RASI_SLUG.map((_, i) => (i === r ? '' : `<li><a href="${rasiPath(lang, sky.year, i)}">${esc(T.rasi[i])}</a></li>`)).join('');
  const links = [FEST[lang] && U.fest_link ? `<a href="${FEST[lang]}">${esc(fill(U.fest_link, v))}</a>` : '', `<a href="${hubPath(lang, sky.year)}">${esc(U.hub_link)}</a>`, `<a href="rasi-palan-${sky.year}/${lang}/${RASI_SLUG[r]}/">${esc(fill(U.yearly, o))}</a>`].filter(Boolean).join(' · ');
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="${hubPath(lang, sky.year)}">${esc(fill(U.hub_h1, v))}</a> › <span>${esc(name)}</span></nav>
<section class="hero" style="grid-template-columns:1fr"><div>
  <h1>${esc(fill(U.h1, o))}</h1>
  <p class="lede">${esc(fill(U.lede, o))}</p>
  <p class="lede"><strong>${esc(U.score_h)}: <span class="stars" aria-label="${x.score}/5">${stars(x.score)}</span> ${esc(U.verdict[x.v])}</strong></p>
</div></section>
${block(fill(U.sun_h, { n: ord[x.sh - 1] }), `<p>${esc(U.sun[x.sh - 1])}</p>`)}
${block(fill(U.pongal_day_h, o), `<p>${esc(moonText)}</p><p><strong>${esc(fill(U.color_line, { color }))}</strong></p>`)}
${block(fill(U.todo_h, o), `<p>${esc(x.sunGood ? U.todo_good : U.todo_hard)}</p>`)}
${block(U.planets_h, `<div class="table-wrap"><table><thead><tr>${U.planets_col.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${planetRows}</tbody></table></div>`)}
${block(fill(U.jup_h, { ...v, n: ord[x.jh - 1] }), `<p>${esc(Y.jupiter[x.jh - 1])}</p>`)}
${block(fill(U.sat_h, { n: ord[x.sat - 1] }), `<p>${esc(Y.saturn[x.sat - 1])}</p>`)}
<div class="ad-slot" data-ad="pongal-mid"></div>
${block(U.chandra_h, `<ul>${x.chandra.map((m) => `<li>${esc(fill(U.chandra_line, { from: moment(lang, m.start), to: moment(lang, m.end) }))}</li>`).join('')}</ul><p class="muted"><small>${esc(U.chandra_note)}</small></p>`)}
${block(U.faq_h, faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''))}
<p class="cta-row"><a class="btn" href="${toolHref(lang, 'index.html')}">${esc(U.cta_chart)}</a></p>
<p>${links}</p>
<p class="muted"><small>${esc(U.science)}</small></p>
${block(fill(U.other, o), `<ul class="archive">${others}</ul>`)}`;
  const graph = [
    { '@type': 'Article', headline: title, inLanguage: lang, description, datePublished: '2026-12-24T00:00:00+05:30', dateModified: new Date().toISOString(), author: { '@type': 'Organization', name: SITE.name, url: SITE.url }, publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.url}/icons/icon-512.png` } }, mainEntityOfPage: url },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: fill(U.hub_h1, v), item: `${SITE.url}/${hubPath(lang, sky.year)}` }, { '@type': 'ListItem', position: 2, name, item: url }] }
  ];
  const kw = `${fill(U.h1, o)}, ${U.rasi_en[r]} ${U.dir.replace(/-/g, ' ')} ${sky.year}`;
  return { file, url, x, html: yearPage({ lang, file, title, description, body, ld: { '@context': 'https://schema.org', '@graph': graph }, keywords: kw, alt: alternates((l) => rasiPath(l, sky.year, r)), langMap: langMap((l) => rasiPath(l, sky.year, r)) }) };
}

function hubPage(lang, sky, rows) {
  const U = TXT[lang], Y = YEAR_TXT[lang], T = I18N.TERMS[lang];
  const v = vars(lang, sky);
  const file = `${hubPath(lang, sky.year)}index.html`, url = `${SITE.url}/${hubPath(lang, sky.year)}`;
  const title = fill(U.hub_title, v), description = fill(U.hub_desc, v);
  const table = rows.map(({ r, x }) => `<tr><th scope="row"><a href="${rasiPath(lang, sky.year, r)}">${esc(T.rasi[r])}</a></th><td><span class="stars" aria-label="${x.score}/5">${stars(x.score)}</span> ${esc(U.verdict[x.v])}${x.moonBad ? `<br><small>! ${esc(U.chandra_short)}</small>` : ''}</td><td>${esc(Y.ord[x.sh - 1])}</td></tr>`).join('');
  const best = [...rows].sort((a, b) => b.x.score - a.x.score || [11, 10, 6, 3].indexOf(b.x.sh) - [11, 10, 6, 3].indexOf(a.x.sh)).slice(0, 4);
  const days = U.days.map((d, i) => `<tr><th scope="row">${esc(d)}</th><td>${esc(dayText(lang, addIso(sky.day, i - 1)))}</td></tr>`).join('');
  const kal = U.kalam, k = sky.kalam;
  const kalRows = [[kal.rise, hhmm(sky.rise)], [kal.rahu, `${hhmm(k.rahu[0])} – ${hhmm(k.rahu[1])}`], [kal.yama, `${hhmm(k.yama[0])} – ${hhmm(k.yama[1])}`], [kal.gulika, `${hhmm(k.gulika[0])} – ${hhmm(k.gulika[1])}`]].map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('');
  const skyLines = ['mars', 'mercury', 'venus', 'jupiter', 'saturn', 'rahu', 'ketu'].map((p) => `<li>${esc(fill(U.sky_line, { planet: T.planet[p], sign: sky.spans[p].map((s) => `${T.rasi[s.rasi]}${s.retro ? ' (R)' : ''}${sky.spans[p].length > 1 ? ` ${fmt(lang, s.from, { day: 'numeric', month: 'short' })}–${fmt(lang, s.to, { day: 'numeric', month: 'short' })}` : ''}`).join(', ') }))}</li>`).join('');
  const body = `<section class="hero" style="grid-template-columns:1fr"><div><h1>${esc(fill(U.hub_h1, v))}</h1><p class="lede"><strong>${esc(dayText(lang, sky.day))}</strong></p><p class="lede">${esc(U.hub_lede)}</p></div></section>
${block(U.lucky_h, `<ul class="archive">${best.map(({ r, x }) => `<li><a href="${rasiPath(lang, sky.year, r)}"><strong>${esc(T.rasi[r])}</strong> <span class="stars" aria-label="${x.score}/5">${stars(x.score)}</span></a></li>`).join('')}</ul>`)}
<section class="block"><div class="table-wrap"><table><thead><tr>${U.hub_col.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${table}</tbody></table></div></section>
${block(fill(U.days_h, v), `<div class="table-wrap"><table><tbody>${days}<tr><th scope="row">☉ → ${esc(T.rasi[9])}</th><td>${esc(v.sank)}</td></tr></tbody></table></div>`)}
${block(U.kalam_h, `<div class="table-wrap"><table><tbody>${kalRows}</tbody></table></div><p class="muted"><small>${esc(U.kalam_note)}</small></p>`)}
<div class="ad-slot" data-ad="pongal-mid"></div>
${block(U.sky_h, `<ul>${skyLines}</ul><p>${esc(fill(U.sky_note, v))}</p>`)}
<p>${FEST[lang] && U.fest_link ? `<a href="${FEST[lang]}">${esc(fill(U.fest_link, v))}</a> · ` : ''}<a href="rasi-palan-${sky.year}/${lang}/">${esc(fill(Y.hub_h1, { year: sky.year }))} →</a> · <a href="${toolHref(lang, 'panchangam.html')}">${esc(I18N.UI[lang].nav_panchang)} →</a></p>
<p class="muted"><small>${esc(U.science)}</small></p>`;
  const graph = [
    { '@type': 'CollectionPage', name: title, inLanguage: lang, description, url },
    { '@type': 'Event', name: fill(U.hub_h1, v), startDate: sky.day, endDate: sky.day, eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'Place', name: 'India', address: { '@type': 'PostalAddress', addressCountry: 'IN' } }, description, inLanguage: lang, organizer: { '@type': 'Organization', name: SITE.name, url: SITE.url }, image: `${SITE.url}/icons/og.png` }
  ];
  return { file, url, html: yearPage({ lang, file, title, description, body, ld: { '@context': 'https://schema.org', '@graph': graph }, keywords: fill(U.hub_kw, v), alt: alternates((l) => hubPath(l, sky.year)), langMap: langMap((l) => hubPath(l, sky.year)) }), best };
}

export function buildPongal(root, today) {
  const urls = [];
  for (const year of PONGAL_YEARS) for (const lang of PONGAL_LANGS) {
    const dir = join(root, `${TXT[lang].dir}-${year}`); if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
    const sky = pongalSky(year, lang);
    const rows = RASI_SLUG.map((_, r) => { const p = rasiPage(lang, sky, r); writePage(root, p.file, p.html); urls.push([p.url, today]); return { r, x: p.x }; });
    const h = hubPage(lang, sky, rows); writePage(root, h.file, h.html); urls.push([h.url, today]);
  }
  return urls;
}

// Data for the Shorts maker (social/pongal-<year>.json)
export function pongalData(year) {
  return Object.fromEntries(PONGAL_LANGS.map((lang) => {
    const sky = pongalSky(year, lang);
    return [lang, { day: sky.day, sankranti: C.istParts(sky.sankranti), end: sky.end, moonRasi: sky.moonRasi, kalam: sky.kalam, rise: sky.rise, rasi: RASI_SLUG.map((slug, r) => { const x = readings(sky, r); return { slug, score: x.score, sh: x.sh, sunGood: x.sunGood, moonBad: x.moonBad, chandra: x.chandra.map((m) => [C.istParts(m.start).iso, C.istParts(m.end).iso]) }; }) }];
  }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const n = buildPongal(root, new Date().toISOString().slice(0, 10)).length;
  for (const y of PONGAL_YEARS) { mkdirSync(join(root, 'social'), { recursive: true }); writeFileSync(join(root, 'social', `pongal-${y}.json`), JSON.stringify(pongalData(y))); }
  console.log(`Pongal rasi palan: ${n} pages`);
}
