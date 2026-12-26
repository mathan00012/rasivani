// Yearly rasi palan pages, built by tools/daily.mjs (or alone: node tools/year.mjs):
//   rasi-palan-<year>/<lang>/            hub: the big planet moves of the year + 12 rasi cards
//   rasi-palan-<year>/<lang>/<rasi>/     one page per Moon sign: ratings, Saturn / Jupiter / Rahu-Ketu, month by month, remedies, FAQ
// Every date comes from the site's own astronomy engine (js/astro.js): the sky is scanned each day at noon IST to find
// a change, then the exact minute is found by bisection (a change after noon used to show one day late).
// Readings follow classical gochara rules counted from the Moon sign. Text: content/year/<lang>.mjs.
import { writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, layout, toolHref } from './build.mjs';
import { topicPicker, feedbackBox } from './funnel.mjs';

await import('../js/astro.js'); await import('../js/i18n.js');
const { Astro: A, I18N } = globalThis;

export const YEAR_LANGS = ['ta', 'te', 'hi', 'en'];
export const YEARS = [2027];
const TXT = {};
for (const l of YEAR_LANGS) TXT[l] = (await import(`../content/year/${l}.mjs`)).default;
const RASI_SLUG = ['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrischika', 'dhanu', 'makara', 'kumbha', 'meena'];
const RASI_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
const LORD_DAY = { sun: 0, moon: 1, mars: 2, mercury: 3, jupiter: 4, venus: 5, saturn: 6 };
const LORD_NUM = { sun: 1, moon: 2, jupiter: 3, mercury: 5, venus: 6, saturn: 8, mars: 9 };
const LORD_COLOR = { sun: 2, moon: 0, mars: 1, mercury: 3, jupiter: 4, venus: 0, saturn: 5 }; // index into the colour list below
const COLORS = {
  ta: ['வெள்ளை', 'சிவப்பு', 'ஆரஞ்சு', 'பச்சை', 'மஞ்சள்', 'நீலம்'],
  te: ['తెలుపు', 'ఎరుపు', 'నారింజ', 'ఆకుపచ్చ', 'పసుపు', 'నీలం'],
  hi: ['सफ़ेद', 'लाल', 'नारंगी', 'हरा', 'पीला', 'नीला'],
  en: ['White', 'Red', 'Orange', 'Green', 'Yellow', 'Blue']
};
const WEEKDAY = (lang, d) => new Intl.DateTimeFormat(`${lang}-IN`, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + d))); // 1 Jan 2023 was a Sunday
const GOOD = { sun: [3, 6, 10, 11], mars: [3, 6, 11], jupiter: [2, 5, 7, 9, 11], saturn: [3, 6, 11], rahu: [3, 6, 11], ketu: [3, 6, 11] };
const SLOW = ['saturn', 'jupiter', 'rahu', 'ketu', 'mars'];
const DAY = 864e5;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const fmt = (lang, d, o) => new Intl.DateTimeFormat(`${lang}-IN`, { timeZone: 'UTC', ...o }).format(new Date(d + 'T00:00:00Z'));
const dateText = (lang, d) => fmt(lang, d, { day: 'numeric', month: 'long', year: 'numeric' });
const timeText = (lang, t) => new Intl.DateTimeFormat(`${lang}-IN`, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(`2000-01-01T${t}:00Z`));
const monthText = (lang, m, y) => fmt(lang, `${y}-${String(m).padStart(2, '0')}-01`, { month: 'long' });
const house = (planetRasi, moonRasi) => ((planetRasi - moonRasi + 12) % 12) + 1;

// ---- the year's sky: where each slow planet is, as segments, plus retro turns
// Planet positions at any moment (ms since epoch), Chennai, IST
const CHENNAI = { lat: 13.0827, lon: 80.2707 };
export function skyAt(ms) {
  const d = new Date(ms + 5.5 * 3600e3);
  const c = A.computeChart({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(), mm: d.getUTCMinutes(), tz: 5.5, ...CHENNAI });
  return Object.fromEntries(c.planets.map((p) => [p.key, p]));
}
// The first minute in (a, b] at which test() differs from test(a); a and b are ms, test(ms) returns a comparable value
export function exactChange(a, b, test) {
  const before = test(a);
  while (b - a > 60e3) { const m = Math.floor((a + b) / 2); if (test(m) === before) a = m; else b = m; }
  return b;
}
// IST calendar date (YYYY-MM-DD) and clock time (HH:MM) of a moment
export const istDate = (ms) => new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10);
export const istTime = (ms) => new Date(ms + 5.5 * 3600e3).toISOString().slice(11, 16);
const cache = {};
export function yearSky(year) {
  if (cache[year]) return cache[year];
  const start = Date.UTC(year, 0, 1, 6, 30), end = Date.UTC(year + 1, 0, 1, 6, 30); // noon IST
  const seg = Object.fromEntries(SLOW.map((k) => [k, []]));
  const events = [];
  const mid = {}; // planets on the 15th of each month (for the month table)
  let prev = null;
  for (let t = start; t < end; t += DAY) {
    const P = skyAt(t);
    const d = new Date(t + 5.5 * 3600e3);
    const m = d.getUTCMonth() + 1, dd = d.getUTCDate();
    const noonDay = istDate(t);
    if (dd === 15) mid[m] = { sun: P.sun.rasi, mars: P.mars.rasi, jupiter: P.jupiter.rasi, saturn: P.saturn.rasi, rahu: P.rahu.rasi, ketu: P.ketu.rasi };
    for (const k of SLOW) {
      const s = seg[k], last = s[s.length - 1];
      if (!last) { s.push({ rasi: P[k].rasi, from: noonDay, to: null, retroAtStart: P[k].retro }); continue; }
      if (last.rasi !== P[k].rasi) {
        // the change happened between yesterday's noon and today's: find the minute
        const at = exactChange(t - DAY, t, (ms) => skyAt(ms)[k].rasi);
        const day = istDate(at);
        last.to = iso(Date.parse(day) - DAY);
        events.push({ kind: 'ingress', planet: k, rasi: P[k].rasi, date: day, time: istTime(at) });
        s.push({ rasi: P[k].rasi, from: day, to: null, retroAtStart: P[k].retro });
      }
      if (prev && k !== 'rahu' && k !== 'ketu' && prev[k] !== P[k].retro) {
        const at = exactChange(t - DAY, t, (ms) => skyAt(ms)[k].retro);
        events.push({ kind: P[k].retro ? 'retro' : 'direct', planet: k, rasi: P[k].rasi, date: istDate(at), time: istTime(at) });
      }
    }
    prev = Object.fromEntries(SLOW.map((k) => [k, P[k].retro]));
  }
  for (const k of SLOW) seg[k][seg[k].length - 1].to = `${year}-12-31`;
  events.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return (cache[year] = { seg, events, mid });
}

// fraction of the year a planet spends in each house from this Moon sign
const share = (segs, r, year) => segs.map((s) => ({ h: house(s.rasi, r), w: (Date.parse(s.to) - Date.parse(s.from) + DAY) / (365 * DAY), s }));

function readings(r, year) {
  const sky = yearSky(year);
  const J = share(sky.seg.jupiter, r, year), S = share(sky.seg.saturn, r, year), R = share(sky.seg.rahu, r, year), K = share(sky.seg.ketu, r, year);
  const avg = (xs, f) => xs.reduce((a, x) => a + x.w * f(x.h), 0);
  const g = (k) => (h) => (GOOD[k].includes(h) ? 1 : 0);
  const clamp = (x) => Math.max(1, Math.min(5, Math.round(x)));
  const jupGood = avg(J, g('jupiter')), satGood = avg(S, g('saturn')), rahGood = avg(R, g('rahu'));
  const satBad = avg(S, (h) => ([1, 8, 12].includes(h) ? 1 : [4, 7].includes(h) ? 0.6 : 0));
  const area = {
    career: clamp(2.6 + 1.2 * satGood + avg(J, (h) => ([2, 9, 10, 11].includes(h) ? 0.9 : h === 6 || h === 8 ? -0.6 : 0)) + avg(R, (h) => ([3, 6, 10, 11].includes(h) ? 0.6 : 0)) - 0.8 * satBad),
    money: clamp(2.6 + avg(J, (h) => ([2, 11].includes(h) ? 1.6 : [5, 9].includes(h) ? 0.8 : [8, 12].includes(h) ? -0.8 : 0)) + avg(S, (h) => (h === 11 ? 1.2 : h === 3 || h === 6 ? 0.5 : [2, 12, 8].includes(h) ? -0.7 : 0)) + avg(R, (h) => (h === 11 ? 0.6 : h === 12 ? -0.4 : 0))),
    health: clamp(3.4 - 1.4 * satBad + avg(J, (h) => ([6, 8, 12].includes(h) ? -0.6 : h === 1 ? -0.3 : 0)) + avg(R, (h) => ([1, 8].includes(h) ? -0.6 : h === 6 ? 0.5 : 0)) + avg(S, (h) => (h === 6 ? 0.6 : 0))),
    family: clamp(2.8 + avg(J, (h) => ([2, 4, 5, 7, 9].includes(h) ? 1.2 : h === 12 ? -0.4 : 0)) + avg(S, (h) => ([4, 7, 2].includes(h) ? -0.8 : 0)) + avg(K, (h) => ([4, 7].includes(h) ? -0.4 : 0))),
    study: clamp(2.8 + avg(J, (h) => ([5, 9, 4, 2].includes(h) ? 1.3 : [6, 8, 12].includes(h) ? -0.5 : 0)) + avg(S, (h) => (h === 5 ? -0.8 : h === 3 ? 0.4 : 0)) + avg(R, (h) => (h === 5 ? -0.5 : 0)))
  };
  const overall = clamp((area.career + area.money + area.health + area.family) / 4 + 0.4 * (jupGood + satGood + rahGood - 1));
  // months: weighted good / bad houses on the 15th
  const W = { jupiter: 2, saturn: 2, rahu: 1, mars: 1, sun: 1 };
  const months = [];
  for (let m = 1; m <= 12; m++) {
    const P = sky.mid[m]; let score = 0; const good = [], bad = [];
    for (const k of Object.keys(W)) {
      const h = house(P[k], r);
      if (GOOD[k].includes(h)) { score += W[k]; good.push(k); }
      else if ((k === 'saturn' && [1, 8, 12, 4, 7].includes(h)) || (k === 'jupiter' && [6, 8, 12].includes(h)) || (k === 'mars' && [1, 8, 12, 4].includes(h)) || (k === 'sun' && [8, 12].includes(h))) { score -= W[k] * 0.7; bad.push(k); }
    }
    const tone = score >= 4 ? 3 : score >= 1.5 ? 2 : score >= -1 ? 1 : 0;
    const events = sky.events.filter((e) => +e.date.slice(5, 7) === m && e.planet !== 'mars');
    months.push({ m, tone, rating: [2, 3, 4, 5][tone], good, bad, events });
  }
  return { J, S, R, K, area, overall, months };
}

const sadeOf = (h) => (h === 12 ? 'sade1' : h === 1 ? 'sade2' : h === 2 ? 'sade3' : h === 4 ? 'ardha' : h === 7 ? 'kantaka' : h === 8 ? 'ashtama' : GOOD.saturn.includes(h) ? 'good' : 'plain');

function writePage(root, file, html) { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), html); }
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const hubPath = (lang, year) => `rasi-palan-${year}/${lang}/`;
const rasiPath = (lang, year, r) => `rasi-palan-${year}/${lang}/${RASI_SLUG[r]}/`;
const alternates = (path) => YEAR_LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${path(l)}">`).join('');
const langMap = (path) => Object.fromEntries(YEAR_LANGS.map((l) => [l, path(l)]));

function page(o) {
  return layout({ page: 'info', file: o.file, title: `${esc(o.title)} | ${SITE.name}`, description: o.description, body: o.body, base: '../'.repeat(o.file.split('/').length - 1),
    lang: o.lang, fixed: true, alternates: o.alt, head: ld(o.ld), keywords: o.keywords, langMap: o.langMap });
}

function keyDates(year) {
  const sky = yearSky(year), ev = sky.events;
  const sat = ev.filter((e) => e.planet === 'saturn' && e.kind === 'ingress');
  const jup = ev.filter((e) => e.planet === 'jupiter' && e.kind === 'ingress');
  return { sat, jup };
}

function eventLine(lang, e) {
  const U = TXT[lang], T = I18N.TERMS[lang];
  return fill(U.event[e.kind], { planet: T.planet[e.planet], sign: T.rasi[e.rasi], date: dateText(lang, e.date) + (e.time ? `, ${timeText(lang, e.time)}` : '') });
}

function segList(lang, segs, r) {
  const U = TXT[lang], T = I18N.TERMS[lang];
  return segs.map(({ s, h }) => ({ h, label: fill(U.in_house, { planet: '', sign: T.rasi[s.rasi], n: U.ord[h - 1] }).trim(), period: fill(U.period, { from: fmt(lang, s.from, { day: 'numeric', month: 'short' }), to: fmt(lang, s.to, { day: 'numeric', month: 'short' }) }) }));
}

// links to the Guru / Sani peyarchi pages (tools/peyarchi.mjs)
const PEY = { ta: [['guru', 'குரு பெயர்ச்சி {y}'], ['sani', 'சனிப் பெயர்ச்சி {y}']], te: [['guru', 'గురు గోచారం {y}'], ['sani', 'శని గోచారం {y}']], hi: [['guru', 'गुरु गोचर {y}'], ['sani', 'शनि गोचर {y}']], en: [['guru', 'Guru Peyarchi {y}'], ['sani', 'Sani Peyarchi {y}']] };
function rasiPage(lang, year, r) {
  const U = TXT[lang], T = I18N.TERMS[lang];
  const name = T.rasi[r], slug = RASI_SLUG[r];
  const x = readings(r, year);
  const { sat, jup } = keyDates(year);
  const main = (xs) => xs.slice().sort((a, b) => b.w - a.w)[0];
  const sh = main(x.S).h, jh = main(x.J).h, rh = main(x.R).h;
  const file = `${rasiPath(lang, year, r)}index.html`, url = `${SITE.url}/${rasiPath(lang, year, r)}`;
  const title = fill(U.title, { rasi: name, year }), h1 = fill(U.h1, { rasi: name, year });
  const description = fill(U.desc, { rasi: name, sh: U.ord[sh - 1], jh: U.ord[jh - 1], rh: U.ord[rh - 1] });

  const block = (h, inner) => `<section class="block"><h2 class="h3">${esc(h)}</h2>${inner}</section>`;
  const segTable = (segs, textOf, extra) => `<div class="table-wrap"><table><tbody>${segList(lang, segs, r).map((s, i) => `<tr><th scope="row">${esc(s.period)}</th><td><strong>${esc(s.label)}</strong>${extra ? ` · ${esc(extra(segs[i].h))}` : ''}<br>${esc(textOf(s.h))}</td></tr>`).join('')}</tbody></table></div>`;
  const merge = (segs) => segs.filter((s) => s.w > 0.02); // drop 1-week edges
  const areas = `<dl class="meters">${Object.keys(U.area).map((k) => `<div><dt>${esc(U.area[k])}</dt><dd aria-label="${x.area[k]}/5">${stars(x.area[k])}</dd></div>`).join('')}</dl>`;
  const monthRows = x.months.map((mo) => {
    const good = mo.good.map((k) => U.month_focus[k]).filter(Boolean), bad = mo.bad.map((k) => U.month_careful[k]).filter(Boolean);
    const parts = [U.month_tone[mo.tone]];
    if (good.length) parts.push(fill(U.month_good_for, { list: good.slice(0, 2).join(', ') }));
    if (bad.length) parts.push(fill(U.month_watch, { list: bad.slice(0, 2).join(', ') }));
    const ev = mo.events.map((e) => eventLine(lang, e));
    return `<tr><th scope="row">${esc(monthText(lang, mo.m, year))}</th><td aria-label="${mo.rating}/5" class="stars">${stars(mo.rating)}</td><td>${esc(parts.join(' '))}${ev.length ? `<br><small>${esc(ev.join(' · '))}</small>` : ''}</td></tr>`;
  }).join('');
  const sadeSegs = merge(x.S).filter((s) => [12, 1, 2].includes(s.h));
  const sade = sadeSegs.length
    ? sadeSegs.map((s) => fill(U.sade_yes, { phase: U.status[sadeOf(s.h)], period: fill(U.period, { from: dateText(lang, s.s.from), to: dateText(lang, s.s.to) }) })).join(' ')
    : fill(U.sade_no, { rasi: name });
  const satStatus = [...new Set(merge(x.S).map((s) => U.status[sadeOf(s.h)]))].join(' → ');
  const needs = { saturn: merge(x.S).some((s) => !GOOD.saturn.includes(s.h)), jupiter: merge(x.J).some((s) => [1, 3, 4, 6, 8, 10, 12].includes(s.h)), rahu: !GOOD.rahu.includes(rh), ketu: !GOOD.ketu.includes(main(x.K).h) };
  const remedies = [...Object.keys(needs).filter((k) => needs[k]).map((k) => U.remedy[k]), U.remedy.all];
  const lord = RASI_LORD[r];
  const faqVars = { rasi: name, sani: sat[0] ? dateText(lang, sat[0].date) : '', sani_back: sat[1] ? dateText(lang, sat[1].date) : '', sade, g1: jup[0] ? dateText(lang, jup[0].date) : '', g2: jup[1] ? dateText(lang, jup[1].date) : '', g3: jup[2] ? dateText(lang, jup[2].date) : '' };
  const faq = U.faq.map(([q, a]) => [fill(q, faqVars), fill(a, faqVars)]);
  const others = RASI_SLUG.map((s, i) => (i === r ? '' : `<li><a href="${rasiPath(lang, year, i)}">${esc(T.rasi[i])}</a></li>`)).join('');

  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="${hubPath(lang, year)}">${esc(fill(U.hub_h1, { year }))}</a> › <span>${esc(name)}</span></nav>
<section class="hero" style="grid-template-columns:1fr"><div>
  <h1>${esc(h1)}</h1>
  <p class="lede">${esc(fill(U.lede, { rasi: name }))}</p>
  <p class="lede"><strong>${esc(U.year_score)}: <span class="stars" aria-label="${x.overall}/5">${stars(x.overall)}</span></strong> ${esc(U.summary[Math.max(0, Math.min(3, x.overall - 2))])}</p>
</div></section>
${block(U.areas, areas)}
${block(U.saturn_h, `<p><strong>${esc(satStatus)}</strong></p>${segTable(merge(x.S), (h) => U.saturn[h - 1])}<p class="muted"><small>${esc(U.sani_note)}</small></p>`)}
${block(U.jupiter_h, segTable(merge(x.J), (h) => U.jupiter[h - 1]))}
${block(U.nodes_h, `${segTable(merge(x.R), (h) => U.rahu[h - 1])}${segTable(merge(x.K), (h) => U.ketu[h - 1])}`)}
<div class="ad-slot" data-ad="year-mid"></div>
${block(U.months_h, `<div class="table-wrap"><table><thead><tr>${U.month_col.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${monthRows}</tbody></table></div>`)}
${topicPicker(lang, { context: `year-${slug}` })}
${block(U.remedy_h, `<ul>${remedies.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`)}
${block(fill(U.lucky_h, { rasi: name }), `<div class="table-wrap"><table><tbody><tr><th scope="row">${esc(U.lucky.day)}</th><td>${esc(WEEKDAY(lang, LORD_DAY[lord]))}</td></tr><tr><th scope="row">${esc(U.lucky.color)}</th><td>${esc(COLORS[lang][LORD_COLOR[lord]])}</td></tr><tr><th scope="row">${esc(U.lucky.number)}</th><td>${LORD_NUM[lord]}</td></tr></tbody></table></div>`)}
${block(U.faq_h, faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''))}
<p class="cta-row"><a class="btn" href="${toolHref(lang, 'index.html')}">${esc(U.cta_chart)}</a></p>
${feedbackBox(lang, `year-${lang}-${slug}`)}
<p>${PEY[lang].map(([k, t]) => `<a href="${k}-peyarchi-${year}/${lang}/${slug}/">${esc(t.replace('{y}', year))} →</a>`).join(' · ')}</p>
<p class="muted"><small>${esc(U.science)} ${esc(U.updated)}</small></p>
${block(U.other, `<ul class="archive">${others}</ul>`)}`;
  const graph = [
    { '@type': 'Article', headline: title, inLanguage: lang, description, datePublished: `${year - 1}-12-16T00:00:00+05:30`, dateModified: new Date().toISOString(), author: { '@type': 'Organization', name: SITE.name, url: SITE.url }, publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.url}/icons/icon-512.png` } }, mainEntityOfPage: url },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: fill(U.hub_h1, { year }), item: `${SITE.url}/${hubPath(lang, year)}` }, { '@type': 'ListItem', position: 2, name, item: url }] }
  ];
  const html = page({ lang, file, title, description, body, ld: { '@context': 'https://schema.org', '@graph': graph }, keywords: fill(U.kw, { rasi: name, slug }), alt: alternates((l) => rasiPath(l, year, r)), langMap: langMap((l) => rasiPath(l, year, r)) });
  return { file, url, html, x };
}

function hubPage(lang, year, rows) {
  const U = TXT[lang], T = I18N.TERMS[lang];
  const { sat } = keyDates(year);
  const file = `${hubPath(lang, year)}index.html`, url = `${SITE.url}/${hubPath(lang, year)}`;
  const title = fill(U.hub_title, { year }), description = fill(U.hub_desc, { sani: sat[0] ? dateText(lang, sat[0].date) : '' });
  const ev = yearSky(year).events.filter((e) => e.planet !== 'mars').map((e) => `<li>${esc(eventLine(lang, e))}</li>`).join('');
  const cards = rows.map(({ r, x }) => `<li><a href="${rasiPath(lang, year, r)}"><strong>${esc(T.rasi[r])}</strong> <span class="stars" aria-label="${x.overall}/5">${stars(x.overall)}</span></a></li>`).join('');
  const body = `<section class="hero" style="grid-template-columns:1fr"><div><h1>${esc(fill(U.hub_h1, { year }))}</h1><p class="lede">${esc(U.hub_lede)}</p></div></section>
<section class="block"><ul class="archive">${cards}</ul></section>
<section class="block"><h2 class="h3">${esc(U.hub_events)}</h2><ul>${ev}</ul><p class="muted"><small>${esc(U.sani_note)}</small></p></section>
<p class="muted"><small>${esc(U.science)}</small></p>`;
  const graph = [{ '@type': 'CollectionPage', name: title, inLanguage: lang, description, url }];
  return { file, url, html: page({ lang, file, title, description, body, ld: { '@context': 'https://schema.org', '@graph': graph }, keywords: U.hub_kw, alt: alternates((l) => hubPath(l, year)), langMap: langMap((l) => hubPath(l, year)) }) };
}

export function buildYear(root, today) {
  const urls = [];
  for (const year of YEARS) {
    for (const lang of YEAR_LANGS) {
      const dir = join(root, `rasi-palan-${year}`, lang); if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
      const rows = RASI_SLUG.map((_, r) => { const p = rasiPage(lang, year, r); writePage(root, p.file, p.html); urls.push([p.url, today]); return { r, x: p.x }; });
      const h = hubPage(lang, year, rows); writePage(root, h.file, h.html); urls.push([h.url, today]);
    }
  }
  return urls;
}

// Data for the Shorts / long video maker (social/year-<year>.json)
export function yearData(year) {
  const out = { year, events: yearSky(year).events.filter((e) => e.planet !== 'mars'), rasi: [] };
  RASI_SLUG.forEach((slug, r) => { const x = readings(r, year); out.rasi.push({ slug, overall: x.overall, area: x.area, months: x.months.map((m) => m.rating), saturn: x.S.map((s) => ({ h: s.h, from: s.s.from, to: s.s.to })), jupiter: x.J.map((s) => ({ h: s.h, from: s.s.from, to: s.s.to })), rahu: x.R.map((s) => s.h)[0], ketu: x.K.map((s) => s.h)[0] }); });
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const n = buildYear(root, new Date().toISOString().slice(0, 10)).length;
  for (const y of YEARS) { mkdirSync(join(root, 'social'), { recursive: true }); writeFileSync(join(root, 'social', `year-${y}.json`), JSON.stringify(yearData(y))); }
  console.log(`Yearly rasi palan: ${n} pages`);
}

// shared with tools/peyarchi.mjs
export { TXT as YEAR_TXT, RASI_SLUG, page as yearPage };
