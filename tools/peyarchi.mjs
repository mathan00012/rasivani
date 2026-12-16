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
import { yearSky, YEAR_TXT, YEAR_LANGS, RASI_SLUG, yearPage } from './year.mjs';

const { I18N } = globalThis;
const P_TXT = {};
for (const l of YEAR_LANGS) P_TXT[l] = (await import(`../content/peyarchi/${l}.mjs`)).default;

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

const base = (p) => `${p.key}-peyarchi-${p.year}`;
const hubPath = (p, lang) => `${base(p)}/${lang}/`;
const rasiPath = (p, lang, r) => `${base(p)}/${lang}/${RASI_SLUG[r]}/`;
const alternates = (path) => YEAR_LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${path(l)}">`).join('');
const langMap = (path) => Object.fromEntries(YEAR_LANGS.map((l) => [l, path(l)]));
function writePage(root, file, html) { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), html); }

function vars(p, lang, d) {
  const U = P_TXT[lang], T = I18N.TERMS[lang];
  return { name: U.name[p.planet], alt: U.alt[p.planet], year: p.year, planet: T.planet[p.planet], from: T.rasi[d.from], to: T.rasi[d.to], date: dateText(lang, d.date) };
}
function rasiInfo(p, lang, d, r) {
  const Y = YEAR_TXT[lang], U = P_TXT[lang];
  const hb = house(d.from, r), ha = house(d.to, r);
  const sb = SCORE[p.planet](hb), sa = SCORE[p.planet](ha);
  const text = (h) => Y[p.planet][h - 1];
  return { hb, ha, sb, sa, v: verdictOf(sa), trend: sa > sb ? U.better : sa < sb ? U.worse : U.same, before: text(hb), after: text(ha), status: p.planet === 'saturn' ? Y.status[sadeOf(ha)] : '' };
}

function keyDateLines(p, lang, d) {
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
  const o = { ...v, rasi: name, hb: Y.ord[x.hb - 1], ha: Y.ord[x.ha - 1] };
  const file = `${rasiPath(p, lang, r)}index.html`, url = `${SITE.url}/${rasiPath(p, lang, r)}`;
  const title = fill(U.title, o), h1 = fill(U.h1, o), description = fill(U.desc, o);
  const remedy = `${Y.remedy[p.planet]} ${Y.remedy.all}`;
  const faq = U.faq.map(([q, a]) => [fill(q, o), fill(a, { ...o, verdict: U.verdict[x.v], after: x.after, remedy })]);
  const block = (h, inner) => `<section class="block"><h2 class="h3">${esc(h)}</h2>${inner}</section>`;
  const others = RASI_SLUG.map((_, i) => (i === r ? '' : `<li><a href="${rasiPath(p, lang, i)}">${esc(T.rasi[i])}</a></li>`)).join('');
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="${hubPath(p, lang)}">${esc(fill(U.hub_h1, v))}</a> › <span>${esc(name)}</span></nav>
<section class="hero" style="grid-template-columns:1fr"><div>
  <h1>${esc(h1)}</h1>
  <p class="lede">${esc(fill(U.lede, o))}</p>
</div></section>
${block(fill(U.verdict_h, o), `<p><strong>${esc(U.verdict[x.v])}</strong> <span class="stars" aria-label="${x.sa}/5">${stars(x.sa)}</span>${x.status ? ` · ${esc(x.status)}` : ''}</p><p>${esc(x.trend)}</p>`)}
${block(fill(U.after_h, { ...o, n: o.ha }), `<p>${esc(x.after)}</p>`)}
${block(fill(U.before_h, { ...o, n: o.hb }), `<p>${esc(x.before)}</p>`)}
<div class="ad-slot" data-ad="peyarchi-mid"></div>
${block(U.dates_h, `<ul>${keyDateLines(p, lang, d).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>${p.planet === 'saturn' ? `<p class="muted"><small>${esc(Y.sani_note)}</small></p>` : ''}`)}
${block(U.remedy_h, `<ul><li>${esc(Y.remedy[p.planet])}</li><li>${esc(Y.remedy.all)}</li></ul>`)}
${block(U.faq_h, faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''))}
<p class="cta-row"><a class="btn" href="rasi-palan-${p.year}/${lang}/${RASI_SLUG[r]}/">${esc(fill(U.yearly, o))}</a> <a class="btn btn-ghost" href="${toolHref(lang, 'index.html')}">${esc(U.cta_chart)}</a> <a class="btn btn-ghost" href="reports?report=complete">${esc(U.cta_report)}</a></p>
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
