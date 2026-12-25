// New-year rasi palan pages for the 60-year cycle year that starts in spring, built by tools/daily.mjs (or alone: node tools/newyear.mjs):
//   tamil-puthandu-rasi-palan-<year>/ta/   Tamil New Year (Chithirai 1, Sun enters Mesha): Tamil solar months Chithirai to Panguni
//   ugadi-rasi-phalalu-<year>/te/          Ugadi (Chaitra shukla pratipada): Telugu lunar months Chaitra to Phalguna
//   .../<rasi>/                            one page per Moon sign: month-by-month rating with reasons, best months per goal,
//                                          Saturn / Jupiter / Rahu-Ketu advice for the year, the new-year day, remedy, FAQ
// Every position comes from the site's engine (js/astro.js), sampled daily at noon IST. Readings: classical gochara from the
// Moon sign. Text: content/newyear/<lang>.mjs (new-year advice, kept apart from the calendar-year pages in tools/year.mjs).
import { writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, toolHref } from './build.mjs';
import { yearSky, YEAR_TXT, RASI_SLUG, yearPage } from './year.mjs';
import * as C from './calendar.mjs';

const { Astro: A, I18N } = globalThis;
export const NY_LANGS = ['ta', 'te'];
export const NY_YEARS = [2027];
const TXT = {}, PAGES = {};
for (const l of NY_LANGS) { TXT[l] = (await import(`../content/newyear/${l}.mjs`)).default; PAGES[l] = (await import(`../content/pages/${l}.mjs`)).default.ui; }
const CITY = { ta: [13.0827, 80.2707], te: [17.385, 78.4867] };
const FEST = { ta: 'festivals/ta/tamil-puthandu/', te: 'festivals/te/ugadi/' };
const H = 3600e3, DAY = 864e5;
const GOOD = { sun: [3, 6, 10, 11], mars: [3, 6, 11], mercury: [2, 4, 6, 8, 10, 11], jupiter: [2, 5, 7, 9, 11], venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], saturn: [3, 6, 11], rahu: [3, 6, 11] };
const WEIGHT = { jupiter: 2, saturn: 2, sun: 1.2, mars: 1, venus: 1, mercury: 0.6, rahu: 0.6 };
const PLANETS = Object.keys(WEIGHT);
const MOON_GOOD = [1, 3, 6, 7, 10, 11];
const RASI_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const house = (p, m) => ((p - m + 12) % 12) + 1;
const addIso = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const fmt = (lang, d, o) => new Intl.DateTimeFormat(`${lang}-IN`, { timeZone: 'UTC', ...o }).format(new Date(d + 'T00:00:00Z'));
const dateText = (lang, d) => fmt(lang, d, { day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = (lang, d) => fmt(lang, d, { day: 'numeric', month: 'short', year: 'numeric' });
const block = (h, inner) => `<section class="block"><h2 class="h3">${esc(h)}</h2>${inner}</section>`;
const clampStars = (x) => Math.max(2, Math.min(5, Math.round(x)));

const hubPath = (lang, y) => `${TXT[lang].dir}-${y}/${lang}/`;
const rasiPath = (lang, y, r) => `${hubPath(lang, y)}${RASI_SLUG[r]}/`;
const alternates = (path) => NY_LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${path(l)}">`).join('');
const langMap = (path) => Object.fromEntries(NY_LANGS.map((l) => [l, path(l)]));
function writePage(root, file, html) { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), html); }

// ---- the year: its months, and every planet's sign each day
const skyCache = {};
export function newYearSky(year, lang) {
  const key = `${year}|${lang}`;
  if (skyCache[key]) return skyCache[key];
  const [lat, lon] = CITY[lang];
  let months, day, sank = null;
  if (lang === 'ta') {
    const ss = C.sankrantis(C.dayStart(`${year}-03-25`), C.dayStart(`${year + 1}-04-25`)).filter((s, i, a) => a.findIndex((b) => b.rasi === 0) <= i).slice(0, 13);
    months = ss.slice(0, 12).map((s, i) => { const iso = C.istParts(s.ms).iso, set = C.dayStart(iso) + C.sun(iso, lat, lon).set * H, from = s.ms < set ? iso : addIso(iso, 1); return { name: PAGES.ta.tamil_months[s.rasi], from, ms: s.ms }; });
    months.forEach((m, i) => { m.to = i < 11 ? addIso(months[i + 1].from, -1) : addIso(C.istParts(ss[12].ms).iso, -1); });
    day = months[0].from; sank = months[0].ms;
  } else {
    const nm = C.tithiSpans(C.dayStart(`${year}-03-01`), C.dayStart(`${year + 1}-04-30`), [0]);
    const start = nm.findIndex((s) => { const lm = C.lunarMonth((s.start + s.end) / 2); return lm.index === 0 && !lm.adhika; });
    const list = nm.slice(start, start + 14);
    months = [];
    for (let i = 0; i < list.length - 1 && months.length < 12 + months.filter((m) => m.adhika).length; i++) {
      const lm = C.lunarMonth((list[i].start + list[i].end) / 2);
      if (months.length && lm.index === 0 && !lm.adhika) break;
      months.push({ name: (lm.adhika ? PAGES.te.adhika + ' ' : '') + PAGES.te.lunar_months[lm.index], from: C.istParts(list[i].start).iso, to: addIso(C.istParts(list[i + 1].start).iso, -1), adhika: lm.adhika });
    }
    day = C.observedDay(list[0], lat, lon);
  }
  const end = months[months.length - 1].to;
  const days = [];
  for (let d = months[0].from; d <= end; d = addIso(d, 1)) {
    const [y, m, dd] = d.split('-').map(Number);
    const c = A.computeChart({ y, m, d: dd, hh: 12, mm: 0, tz: 5.5, lat, lon });
    days.push({ d, P: Object.fromEntries(c.planets.map((p) => [p.key, p.rasi])) });
  }
  // sign spans of the slow planets inside the year
  const spans = {};
  for (const k of ['saturn', 'jupiter', 'rahu', 'ketu']) {
    const s = [];
    for (const { d, P } of days) { const last = s[s.length - 1]; if (last && last.rasi === P[k]) last.to = d; else s.push({ rasi: P[k], from: d, to: d }); }
    spans[k] = s;
  }
  const moves = [...yearSky(year).events, ...yearSky(year + 1).events].filter((e) => e.kind === 'ingress' && ['saturn', 'jupiter', 'rahu'].includes(e.planet) && e.date > months[0].from && e.date <= end);
  const s = C.sun(day, lat, lon), rise = C.dayStart(day) + (s.rise ?? 6) * H;
  skyCache[key] = { year, lang, day, sank, months, days, spans, moves, moonRasi: C.at(rise, lat, lon).moonRasi };
  return skyCache[key];
}

function readings(sky, r) {
  const months = sky.months.map((m) => {
    const ds = sky.days.filter((x) => x.d >= m.from && x.d <= m.to);
    const frac = {}; let pts = 0, max = 0;
    for (const k of PLANETS) { frac[k] = ds.reduce((a, x) => a + (GOOD[k].includes(house(x.P[k], r)) ? 1 : 0), 0) / ds.length; pts += WEIGHT[k] * frac[k]; max += WEIGHT[k]; }
    const mid = ds[Math.floor(ds.length / 2)].P, hs = Object.fromEntries(PLANETS.map((k) => [k, house(mid[k], r)]));
    const ratio = pts / max;
    // reasons: the heaviest planet working for you, and the heaviest one against you
    const order = [...PLANETS].sort((a, b) => WEIGHT[b] - WEIGHT[a]);
    const plus = order.find((k) => frac[k] >= 0.5 && k !== 'rahu'), minus = order.find((k) => frac[k] < 0.5 && k !== 'rahu');
    return { ...m, ratio, stars: clampStars(2 + (ratio - 0.3) * 8), hs, plus, minus, frac };
  });
  const avg = months.reduce((a, m) => a + m.ratio, 0) / months.length;
  const overall = clampStars(2 + (avg - 0.3) * 13);
  const byRatio = [...months].sort((a, b) => b.ratio - a.ratio);
  // strongest run of three months
  let bi = 0, bs = -1;
  for (let i = 0; i + 2 < months.length; i++) { const s = months[i].ratio + months[i + 1].ratio + months[i + 2].ratio; if (s > bs) { bs = s; bi = i; } }
  const goalScore = {
    marriage: (m) => 2 * m.frac.jupiter + m.frac.venus + 0.5 * m.ratio,
    career: (m) => 1.5 * m.frac.sun + 1.5 * m.frac.saturn + m.frac.jupiter + 0.5 * m.ratio,
    property: (m) => 1.5 * m.frac.mars + m.frac.venus + m.frac.jupiter + 0.5 * m.ratio,
    money: (m) => 1.5 * m.frac.jupiter + m.frac.venus + m.frac.mercury + 0.5 * m.ratio
  };
  const goals = Object.fromEntries(Object.entries(goalScore).map(([g, f]) => [g, [...months].sort((a, b) => f(b) - f(a)).slice(0, 2).sort((a, b) => a.from.localeCompare(b.from))]));
  const moonH = house(sky.moonRasi, r);
  return { months, overall, v: overall >= 4 ? 'good' : overall <= 2 ? 'hard' : 'mixed', best: byRatio[0], worst: byRatio[byRatio.length - 1], weak: byRatio.slice(-2).sort((a, b) => a.from.localeCompare(b.from)), run: months.slice(bi, bi + 3), goals, moonH, rh: house(sky.spans.rahu[0].rasi, r), kh: house(sky.spans.ketu[0].rasi, r) };
}

function vars(lang, sky) {
  const U = TXT[lang];
  return { year: sky.year, date: dateText(lang, sky.day), sank: sky.sank ? `${fmt(lang, C.istParts(sky.sank).iso, { day: 'numeric', month: 'long' })} ${C.istParts(sky.sank).hm}` : '', samvat: U.samvat };
}
function moveLine(lang, e) {
  const U = TXT[lang], T = I18N.TERMS[lang];
  return fill(U.move[e.planet], { sign: T.rasi[e.rasi], sign2: T.rasi[(e.rasi + 6) % 12], date: dateText(lang, e.date) });
}

function rasiPage(lang, sky, r) {
  const U = TXT[lang], Y = YEAR_TXT[lang], T = I18N.TERMS[lang], ord = Y.ord;
  const x = readings(sky, r), v = vars(lang, sky), name = T.rasi[r];
  const names = (ms) => ms.map((m) => m.name).join(', ');
  const o = { ...v, rasi: name, rasi_en: U.rasi_en[r], best: x.best.name, worst: x.worst.name, strong: `${x.run[0].name} – ${x.run[2].name}`, weak: names(x.weak), rh: ord[x.rh - 1], kh: ord[x.kh - 1], marriage: names(x.goals.marriage), verdict: U.verdict[x.v] };
  const file = `${rasiPath(lang, sky.year, r)}index.html`, url = `${SITE.url}/${rasiPath(lang, sky.year, r)}`;
  const title = fill(U.title, o), description = fill(U.desc, o);
  const faq = U.faq.map(([q, a]) => [fill(q, o), fill(a, o)]);
  const why = (m) => [m.plus && `✓ ${fill(U.in_h, { planet: T.planet[m.plus], n: ord[m.hs[m.plus] - 1] })}`, m.minus && `! ${fill(U.in_h, { planet: T.planet[m.minus], n: ord[m.hs[m.minus] - 1] })}`].filter(Boolean).map(esc).join('<br>');
  const monthRows = x.months.map((m) => `<tr${m === x.best ? ' class="tara-good"' : ''}><th scope="row">${esc(m.name)}<br><small>${esc(fmt(lang, m.from, { day: 'numeric', month: 'short' }))} – ${esc(shortDate(lang, m.to))}</small></th><td><span class="stars" aria-label="${m.stars}/5">${stars(m.stars)}</span><br><small>${why(m)}</small></td></tr>`).join('');
  const goals = Object.entries(U.goal).map(([g, label]) => `<tr><th scope="row">${esc(label)}</th><td><strong>${esc(names(x.goals[g]))}</strong></td></tr>`).join('');
  // one block per house; a planet that steps back and forth lists each of its periods there
  const seg = (k, list) => { const byH = new Map(); for (const s of list) { const h = house(s.rasi, r); if (!byH.has(h)) byH.set(h, []); byH.get(h).push(s); }
    return [...byH].map(([h, ss]) => block(fill(U[k === 'saturn' ? 'sat_h' : 'jup_h'], { period: ss.map((s) => fill(U.period, { from: shortDate(lang, s.from), to: shortDate(lang, s.to), n: ord[h - 1] })).join('; ') }), `<p>${esc(U[k][h - 1])}</p>`)).join('\n'); };
  const moonText = x.moonH === 8 ? U.moon_bad : fill(MOON_GOOD.includes(x.moonH) ? U.moon_good : U.moon_ok, { n: ord[x.moonH - 1] });
  const others = RASI_SLUG.map((_, i) => (i === r ? '' : `<li><a href="${rasiPath(lang, sky.year, i)}">${esc(T.rasi[i])}</a></li>`)).join('');
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="${hubPath(lang, sky.year)}">${esc(fill(U.hub_h1, v))}</a> › <span>${esc(name)}</span></nav>
<section class="hero" style="grid-template-columns:1fr"><div>
  <h1>${esc(fill(U.h1, o))}</h1>
  <p class="lede">${esc(fill(U.lede, o))}</p>
  <p class="lede"><strong>${esc(U.score_h)}: <span class="stars" aria-label="${x.overall}/5">${stars(x.overall)}</span> ${esc(U.verdict[x.v])}</strong></p>
  <p>${esc(fill(U.summary, o))}</p>
</div></section>
${block(fill(U.first_h, o), `<p>${esc(moonText)}</p>`)}
${block(U.months_h, `<div class="table-wrap"><table><thead><tr>${U.month_col.slice(0, 2).map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${monthRows}</tbody></table></div>`)}
${block(U.goals_h, `<div class="table-wrap"><table><tbody>${goals}</tbody></table></div>`)}
<div class="ad-slot" data-ad="newyear-mid"></div>
<section class="block"><h2 class="h3">${esc(U.planets_h)}</h2></section>
${seg('saturn', sky.spans.saturn)}
${seg('jupiter', sky.spans.jupiter)}
${block(fill(U.rahu_h, o), `<p>${esc(U.rahu[x.rh - 1])}</p>`)}
${block(U.remedy_h, `<p>${esc(U.remedy[RASI_LORD[r]])}</p>`)}
${block(U.faq_h, faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''))}
<p class="cta-row"><a class="btn" href="${toolHref(lang, 'index.html')}">${esc(U.cta_chart)}</a> <a class="btn btn-ghost" href="${toolHref(lang, 'porutham.html')}">${esc(I18N.UI[lang].nav_porutham || '')}</a></p>
<p><a href="${FEST[lang]}">${esc(fill(U.fest_link, v))}</a> · <a href="${hubPath(lang, sky.year)}">${esc(U.hub_link)}</a> · <a href="rasi-palan-${sky.year}/${lang}/${RASI_SLUG[r]}/">${esc(fill(U.yearly, o))}</a></p>
<p class="muted"><small>${esc(U.science)}</small></p>
${block(fill(U.other, o), `<ul class="archive">${others}</ul>`)}`;
  const graph = [
    { '@type': 'Article', headline: title, inLanguage: lang, description, datePublished: '2026-12-25T00:00:00+05:30', dateModified: new Date().toISOString(), author: { '@type': 'Organization', name: SITE.name, url: SITE.url }, publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.url}/icons/icon-512.png` } }, mainEntityOfPage: url },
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
  const table = rows.map(({ r, x }) => `<tr><th scope="row"><a href="${rasiPath(lang, sky.year, r)}">${esc(T.rasi[r])}</a></th><td><span class="stars" aria-label="${x.overall}/5">${stars(x.overall)}</span> ${esc(U.verdict[x.v])}</td><td>${esc(x.best.name)}</td></tr>`).join('');
  const best = [...rows].sort((a, b) => b.x.overall - a.x.overall || b.x.months.reduce((s, m) => s + m.ratio, 0) - a.x.months.reduce((s, m) => s + m.ratio, 0)).slice(0, 4);
  const body = `<section class="hero" style="grid-template-columns:1fr"><div><h1>${esc(fill(U.hub_h1, v))}</h1><p class="lede"><strong>${esc(dateText(lang, sky.day))}</strong></p><p class="lede">${esc(U.hub_lede)}</p></div></section>
${block(U.best_h, `<ul class="archive">${best.map(({ r, x }) => `<li><a href="${rasiPath(lang, sky.year, r)}"><strong>${esc(T.rasi[r])}</strong> <span class="stars" aria-label="${x.overall}/5">${stars(x.overall)}</span></a></li>`).join('')}</ul>`)}
<section class="block"><div class="table-wrap"><table><thead><tr>${U.hub_col.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${table}</tbody></table></div></section>
<div class="ad-slot" data-ad="newyear-mid"></div>
${block(U.moves_h, `<ul>${sky.moves.map((e) => `<li>${esc(moveLine(lang, e))}</li>`).join('')}</ul>`)}
<p><a href="${FEST[lang]}">${esc(fill(U.fest_link, v))}</a> · <a href="rasi-palan-${sky.year}/${lang}/">${esc(fill(Y.hub_h1, { year: sky.year }))} →</a> · <a href="${toolHref(lang, 'panchangam.html')}">${esc(I18N.UI[lang].nav_panchang)} →</a></p>
<p class="muted"><small>${esc(U.science)}</small></p>`;
  const graph = [{ '@type': 'CollectionPage', name: title, inLanguage: lang, description, url }];
  return { file, url, html: yearPage({ lang, file, title, description, body, ld: { '@context': 'https://schema.org', '@graph': graph }, keywords: fill(U.hub_kw, v), alt: alternates((l) => hubPath(l, sky.year)), langMap: langMap((l) => hubPath(l, sky.year)) }), best };
}

export function buildNewYear(root, today) {
  const urls = [];
  for (const year of NY_YEARS) for (const lang of NY_LANGS) {
    const dir = join(root, `${TXT[lang].dir}-${year}`); if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
    const sky = newYearSky(year, lang);
    const rows = RASI_SLUG.map((_, r) => { const p = rasiPage(lang, sky, r); writePage(root, p.file, p.html); urls.push([p.url, today]); return { r, x: p.x }; });
    const h = hubPage(lang, sky, rows); writePage(root, h.file, h.html); urls.push([h.url, today]);
  }
  return urls;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  console.log(`New-year rasi palan: ${buildNewYear(root, new Date().toISOString().slice(0, 10)).length} pages`);
  for (const lang of NY_LANGS) { const sky = newYearSky(2027, lang); console.log(lang, sky.day, sky.months.map((m) => `${m.name} ${m.from}..${m.to}`).join(' | ')); console.log(RASI_SLUG.map((s, r) => { const x = readings(sky, r); return `${s}:${x.overall}`; }).join(', ')); }
}
