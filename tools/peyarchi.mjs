// Guru peyarchi and Sani peyarchi (Jupiter and Saturn sign change) pages, built by tools/daily.mjs (or alone: node tools/peyarchi.mjs):
//   guru-peyarchi-<year>/<lang>/          hub: the date + a table of all 12 rasis (house before → after, result)
//   guru-peyarchi-<year>/<lang>/<rasi>/   one page per Moon sign: before / after, verdict, key dates, remedies, FAQ
//   sani-peyarchi-<year>/<lang>/...       the same for Saturn
// Dates come from the yearly sky in tools/year.mjs (js/astro.js, Lahiri, noon IST). House texts are the
// yearly page texts (content/year/<lang>.mjs); page words are in content/peyarchi/<lang>.mjs.
import { writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, toolHref } from './build.mjs';
import { topicPicker, feedbackBox } from './funnel.mjs';
import { yearSky, YEAR_TXT, YEAR_LANGS, RASI_SLUG, yearPage, skyAt, exactChange, istDate } from './year.mjs';

const { I18N } = globalThis;
const P_TXT = {};
for (const l of YEAR_LANGS) P_TXT[l] = (await import(`../content/peyarchi/${l}.mjs`)).default;
const AREA_TXT = (await import('../content/peyarchi/areas.mjs')).default;
const TA_EN = (await import('../content/pages/ta.mjs')).default.ui.rasi_en; // English spellings Tamil searchers type
const { Astro: A } = globalThis;

// Which sign change each page is about: the planet's first move of the year into a new sign going forward.
export const PEYARCHI = [
  { key: 'guru', planet: 'jupiter', year: 2027, to: 4 },  // Karka → Simha
  { key: 'sani', planet: 'saturn', year: 2027, to: 0 }    // Meena → Mesha
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const dateText = (lang, d) => new Intl.DateTimeFormat(`${lang}-IN`, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d + 'T00:00:00Z'));
const house = (planetRasi, moonRasi) => ((planetRasi - moonRasi + 12) % 12) + 1;
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;

// classical gochara counted from the Moon sign
const SCORE = {
  jupiter: (h) => ([5, 9, 11].includes(h) ? 5 : [2, 7].includes(h) ? 4 : [6, 8, 12].includes(h) ? 2 : 3),
  saturn: (h) => ([3, 6, 11].includes(h) ? 5 : [12, 1, 2, 8, 4, 7].includes(h) ? 2 : 3)
};
const verdictOf = (s) => (s >= 4 ? 'good' : s <= 2 ? 'hard' : 'mixed');
const sadeOf = (h) => (h === 12 ? 'sade1' : h === 1 ? 'sade2' : h === 2 ? 'sade3' : h === 4 ? 'ardha' : h === 7 ? 'kantaka' : h === 8 ? 'ashtama' : [3, 6, 11].includes(h) ? 'good' : 'plain');

// the move itself, plus what follows (a retro step back, the next sign)
export function peyarchiDates(p) {
  const ev = yearSky(p.year).events.filter((e) => e.planet === p.planet && e.kind === 'ingress');
  const i = ev.findIndex((e) => e.rasi === p.to);
  if (i < 0) return null;
  const main = ev[i], after = ev[i + 1] || null;
  const out = { date: main.date, from: (p.to + 11) % 12, to: p.to, back: null, next: null };
  if (after && after.rasi === out.from) {
    out.back = { date: after.date, rasi: after.rasi };
    const again = yearSky(p.year + 1).events.find((e) => e.planet === p.planet && e.kind === 'ingress' && e.rasi === p.to);
    if (again) out.again = again.date;
  } else if (after) out.next = { date: after.date, rasi: after.rasi };
  return out;
}

// The planet's nakshatra journey while it is in the new sign: [{ star, from, to }]. Scanned daily at noon IST until the
// planet moves on to the next sign; each change of star or sign is then found to the minute (exactChange in year.mjs),
// so a change after noon is no longer shown a day late.
const segCache = new Map();
function starSegments(p, d) {
  if (segCache.has(p.key)) return segCache.get(p.key);
  const DAY = 86400000, start = Date.parse(d.date + 'T06:30:00Z'); // noon IST on the day of the move
  const state = (ms) => { const pl = skyAt(ms)[p.planet]; return pl.rasi === p.to ? pl.nak.index : pl.rasi === (p.to + 1) % 12 ? 'next' : 'out'; };
  const marks = [{ day: d.date, st: state(start) }];
  let prev = marks[0].st;
  for (let i = 1; i < 1100 && prev !== 'next'; i++) {
    const t = start + i * DAY, st = state(t);
    if (st !== prev) { const at = exactChange(t - DAY, t, state); marks.push({ day: istDate(at), st: state(at) }); prev = state(at); if (prev !== st) { marks.push({ day: istDate(t), st }); prev = st; } }
  }
  const segs = [];
  marks.forEach((mk, i) => {
    if (typeof mk.st !== 'number' || !marks[i + 1]) return;
    const to = new Date(Date.parse(marks[i + 1].day) - DAY).toISOString().slice(0, 10);
    if (to >= mk.day) segs.push({ star: mk.st, from: mk.day, to });
  });
  segCache.set(p.key, segs);
  return segs;
}
// birth stars (with padas) that make up a Moon sign
function rasiStars(r) {
  const out = [];
  for (let q = 9 * r; q < 9 * r + 9; q++) { const star = Math.floor(q / 4), last = out[out.length - 1]; if (last && last.star === star) last.padas.push((q % 4) + 1); else out.push({ star, padas: [(q % 4) + 1] }); }
  return out;
}
const GOOD_TARA = [1, 3, 5, 7, 8];

const base = (p) => `${p.key}-peyarchi-${p.year}`;
const hubPath = (p, lang) => `${base(p)}/${lang}/`;
const rasiPath = (p, lang, r) => `${base(p)}/${lang}/${RASI_SLUG[r]}/`;
const alternates = (path) => YEAR_LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${path(l)}">`).join('');
const langMap = (path) => Object.fromEntries(YEAR_LANGS.map((l) => [l, path(l)]));
function writePage(root, file, html) { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), html); }

export function vars(p, lang, d) {
  const U = P_TXT[lang], T = I18N.TERMS[lang];
  return { name: U.name[p.planet], alt: U.alt[p.planet], year: p.year, planet: T.planet[p.planet], from: T.rasi[d.from], to: T.rasi[d.to], date: dateText(lang, d.date) };
}
export function rasiInfo(p, lang, d, r) {
  const Y = YEAR_TXT[lang], U = P_TXT[lang];
  const hb = house(d.from, r), ha = house(d.to, r);
  const sb = SCORE[p.planet](hb), sa = SCORE[p.planet](ha);
  const text = (h) => Y[p.planet][h - 1];
  return { hb, ha, sb, sa, v: verdictOf(sa), trend: sa > sb ? U.better : sa < sb ? U.worse : U.same, before: text(hb), after: text(ha), status: p.planet === 'saturn' ? Y.status[sadeOf(ha)] : '' };
}

export function keyDateLines(p, lang, d) {
  const U = P_TXT[lang], T = I18N.TERMS[lang], Y = YEAR_TXT[lang];
  const v = vars(p, lang, d);
  const lines = [fill(Y.event.ingress, { planet: v.planet, sign: v.to, date: v.date })];
  if (d.back) lines.push(fill(U.back_line, { ...v, back: T.rasi[d.back.rasi], bdate: dateText(lang, d.back.date), again: d.again ? dateText(lang, d.again) : '' }));
  if (d.next) lines.push(fill(U.next_line, { ...v, next: T.rasi[d.next.rasi], ndate: dateText(lang, d.next.date) }));
  return lines;
}

function rasiPage(p, lang, d, r) {
  const U = P_TXT[lang], Y = YEAR_TXT[lang], T = I18N.TERMS[lang];
  const name = T.rasi[r], v = vars(p, lang, d), x = rasiInfo(p, lang, d, r);
  const o = { ...v, rasi: name, rasi_en: TA_EN[r], hb: Y.ord[x.hb - 1], ha: Y.ord[x.ha - 1] };
  const file = `${rasiPath(p, lang, r)}index.html`, url = `${SITE.url}/${rasiPath(p, lang, r)}`;
  const title = fill(U.title, o), h1 = fill(U.h1, o), description = fill(U.desc, o);
  const remedy = `${Y.remedy[p.planet]} ${Y.remedy.all}`;
  const faq = U.faq.map(([q, a]) => [fill(q, o), fill(a, { ...o, verdict: U.verdict[x.v], after: x.after, remedy })]);
  const block = (h, inner) => `<section class="block"><h2 class="h3">${esc(h)}</h2>${inner}</section>`;
  const X = AREA_TXT[lang], xo = { ...o, planet: v.planet };
  const areasBlock = block(fill(X.areas_h, xo), `<div class="table-wrap"><table><tbody>${X.areas[p.planet][x.ha - 1].map((t, i) => `<tr><th scope="row">${esc(X.area[i])}</th><td>${esc(t)}</td></tr>`).join('')}</tbody></table></div>`);
  const myStars = rasiStars(r), segs = starSegments(p, d);
  const taraCell = (birth, star) => { const t = ((star - birth + 27) % 27) % 9, ok = GOOD_TARA.includes(t); return `<td class="${ok ? 'tara-good' : 'tara-bad'}">${esc(X.taras[t])}<br><small>${ok ? '✓ ' + esc(X.tara_good) : '! ' + esc(X.tara_bad)}</small></td>`; };
  const starNames = myStars.map((n) => T.nak[n.star]).join(', ');
  const taraBlock = segs.length ? block(fill(X.tara_h, { ...xo, stars: starNames }), `<p>${esc(fill(X.tara_intro, xo))}</p>
<div class="table-wrap"><table class="tara-table"><thead><tr><th scope="col">${esc(fill(X.tara_col, xo))}</th>${myStars.map((n) => `<th scope="col">${esc(T.nak[n.star])}</th>`).join('')}</tr></thead><tbody>${segs.map((g) => `<tr><th scope="row">${esc(T.nak[g.star])}<br><small>${esc(fill(X.period, { from: dateText(lang, g.from), to: dateText(lang, g.to) }))}</small></th>${myStars.map((n) => taraCell(n.star, g.star)).join('')}</tr>`).join('')}</tbody></table></div>
<p class="muted"><small>${esc(fill(X.tara_note, xo))}</small></p>`) : '';
  const others = RASI_SLUG.map((_, i) => (i === r ? '' : `<li><a href="${rasiPath(p, lang, i)}">${esc(T.rasi[i])}</a></li>`)).join('');
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="${hubPath(p, lang)}">${esc(fill(U.hub_h1, v))}</a> › <span>${esc(name)}</span></nav>
<section class="hero" style="grid-template-columns:1fr"><div>
  <h1>${esc(h1)}</h1>
  <p class="lede">${esc(fill(U.lede, o))}</p>
</div></section>
${block(fill(U.verdict_h, o), `<p><strong>${esc(U.verdict[x.v])}</strong> <span class="stars" aria-label="${x.sa}/5">${stars(x.sa)}</span>${x.status ? ` · ${esc(x.status)}` : ''}</p><p>${esc(x.trend)}</p>`)}
${block(fill(U.after_h, { ...o, n: o.ha }), `<p>${esc(x.after)}</p>`)}
${block(fill(U.before_h, { ...o, n: o.hb }), `<p>${esc(x.before)}</p>`)}
${areasBlock}
${taraBlock}
<div class="ad-slot" data-ad="peyarchi-mid"></div>
${block(U.dates_h, `<ul>${keyDateLines(p, lang, d).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>${p.planet === 'saturn' ? `<p class="muted"><small>${esc(Y.sani_note)}</small></p>` : ''}`)}
${topicPicker(lang, { context: `${p.key}-${RASI_SLUG[r]}` })}
${block(U.remedy_h, `<ul><li>${esc(Y.remedy[p.planet])}</li><li>${esc(Y.remedy.all)}</li></ul>`)}
${block(U.faq_h, faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''))}
<p class="cta-row"><a class="btn" href="rasi-palan-${p.year}/${lang}/${RASI_SLUG[r]}/">${esc(fill(U.yearly, o))}</a> <a class="btn btn-ghost" href="${toolHref(lang, 'index.html')}">${esc(U.cta_chart)}</a></p>
${feedbackBox(lang, `${p.key}-${lang}-${RASI_SLUG[r]}`)}
<p class="muted"><small>${esc(Y.science)}</small></p>
${block(fill(U.other, o), `<ul class="archive">${others}</ul>`)}`;
  const graph = [
    { '@type': 'Article', headline: title, inLanguage: lang, description, datePublished: '2026-12-16T00:00:00+05:30', dateModified: new Date().toISOString(), author: { '@type': 'Organization', name: SITE.name, url: SITE.url }, publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.url}/icons/icon-512.png` } }, mainEntityOfPage: url },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: fill(U.hub_h1, v), item: `${SITE.url}/${hubPath(p, lang)}` }, { '@type': 'ListItem', position: 2, name, item: url }] }
  ];
  const kw = `${o.name} ${p.year} ${name}, ${U.alt[p.planet]} ${p.year} ${RASI_SLUG[r]}, ${p.key} peyarchi ${p.year} ${RASI_SLUG[r]}`;
  return { file, url, html: yearPage({ lang, file, title, description, body, ld: { '@context': 'https://schema.org', '@graph': graph }, keywords: kw, alt: alternates((l) => rasiPath(p, l, r)), langMap: langMap((l) => rasiPath(p, l, r)) }), x };
}

function hubPage(p, lang, d) {
  const U = P_TXT[lang], Y = YEAR_TXT[lang], T = I18N.TERMS[lang];
  const v = vars(p, lang, d);
  const file = `${hubPath(p, lang)}index.html`, url = `${SITE.url}/${hubPath(p, lang)}`;
  const title = fill(U.hub_title, v), description = fill(U.hub_desc, v);
  const rows = RASI_SLUG.map((_, r) => { const x = rasiInfo(p, lang, d, r); return `<tr><th scope="row"><a href="${rasiPath(p, lang, r)}">${esc(T.rasi[r])}</a></th><td>${esc(Y.ord[x.hb - 1])} → <strong>${esc(Y.ord[x.ha - 1])}</strong></td><td><span class="stars" aria-label="${x.sa}/5">${stars(x.sa)}</span> ${esc(U.verdict[x.v])}${x.status ? `<br><small>${esc(x.status)}</small>` : ''}</td></tr>`; }).join('');
  const other = PEYARCHI.filter((q) => q !== p).map((q) => `<a href="${hubPath(q, lang)}">${esc(fill(U.hub_link, vars(q, lang, peyarchiDates(q))))}</a>`).join(' · ');
  const body = `<section class="hero" style="grid-template-columns:1fr"><div><h1>${esc(fill(U.hub_h1, v))}</h1><p class="lede">${esc(fill(U.hub_lede, v))}</p></div></section>
<section class="block"><div class="table-wrap"><table><thead><tr>${U.col.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>
<section class="block"><h2 class="h3">${esc(U.dates_h)}</h2><ul>${keyDateLines(p, lang, d).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>${p.planet === 'saturn' ? `<p class="muted"><small>${esc(Y.sani_note)}</small></p>` : ''}</section>
<p>${other} · <a href="rasi-palan-${p.year}/${lang}/">${esc(fill(YEAR_TXT[lang].hub_h1, { year: p.year }))}</a></p>
<p class="muted"><small>${esc(Y.science)}</small></p>`;
  const graph = [{ '@type': 'CollectionPage', name: title, inLanguage: lang, description, url }];
  return { file, url, html: yearPage({ lang, file, title, description, body, ld: { '@context': 'https://schema.org', '@graph': graph }, keywords: `${v.name} ${p.year}, ${v.alt} ${p.year}, ${p.key} peyarchi ${p.year}`, alt: alternates((l) => hubPath(p, l)), langMap: langMap((l) => hubPath(p, l)) }) };
}

export function buildPeyarchi(root, today) {
  const urls = [];
  for (const p of PEYARCHI) {
    const d = peyarchiDates(p); if (!d) continue;
    for (const lang of YEAR_LANGS) {
      const dir = join(root, base(p), lang); if (existsSync(dir)) rmSync(dir, { recursive: true, force: true });
      RASI_SLUG.forEach((_, r) => { const pg = rasiPage(p, lang, d, r); writePage(root, pg.file, pg.html); urls.push([pg.url, today]); });
      const h = hubPage(p, lang, d); writePage(root, h.file, h.html); urls.push([h.url, today]);
    }
  }
  return urls;
}

// data for the video maker (social/peyarchi-<year>.json)
export function peyarchiData() {
  return PEYARCHI.map((p) => { const d = peyarchiDates(p); return { ...p, ...d, rasi: RASI_SLUG.map((slug, r) => { const hb = house(d.from, r), ha = house(d.to, r); return { slug, hb, ha, score: SCORE[p.planet](ha), before: SCORE[p.planet](hb) }; }) }; });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const n = buildPeyarchi(root, new Date().toISOString().slice(0, 10)).length;
  console.log(`Peyarchi pages: ${n}`);
  console.log(JSON.stringify(peyarchiData().map(({ key, date, from, to, back, again, next }) => ({ key, date, from, to, back, again, next }))));
}
