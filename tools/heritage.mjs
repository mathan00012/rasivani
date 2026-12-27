// RasiVani History (category "RasiVani Varalaru"): long, native articles that go with our history documentaries.
//   heritage/<lang>/                 hub for the language
//   heritage/<lang>/<slug>/          one article (text in content/heritage/<slug>.mjs, written natively per language)
// Built by tools/build.mjs (so tools/daily.mjs, which imports it, keeps the pages and the sitemap entries).
// Each article: lede + key facts, the film (embedded only once its YouTube id is filled in; before that a dated
// "coming soon" note), sections with our own SVG diagrams, a dated visitor box, FAQ, related links, sources.
// No horoscope or report offers on these pages on purpose: they are for history readers.
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const HERITAGE_LANGS = ['ta', 'te', 'hi', 'en'];
const TODAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

const UI = {
  ta: { hub: 'ராசிவாணி வரலாறு', hub_title: 'ராசிவாணி வரலாறு: தமிழர் கோயில்கள், அணைகள், மறந்த கதைகள் | RasiVani', hub_desc: 'தஞ்சை பெரிய கோயில், கல்லணை போன்ற இடங்களின் உண்மை வரலாறு, எளிய படங்கள், போகும் முன் தெரிய வேண்டியவை, ஆதாரங்களுடன்.', hub_lede: 'எங்கள் வரலாற்று வீடியோக்களின் முழுக் கதை. ஒவ்வொரு பக்கத்திலும் எது உறுதியான வரலாறு, எது மரபுக் கதை என்று பிரித்துச் சொல்கிறோம்.', key: 'ஒரே பார்வையில்', film: 'வீடியோ', play: 'வீடியோவை இயக்கு', watch: 'YouTube-இல் பாருங்கள்', soon: 'இந்தக் கதையின் வீடியோ {date} அன்று எங்கள் YouTube சேனலில் வருகிறது.', channel: 'RasiVani YouTube சேனல்', visit: 'போகும் முன்', checked: '{date} அன்று சரிபார்த்தது. கோயில் / அலுவலக அறிவிப்பைப் பார்த்துக் கிளம்புங்கள்.', faq: 'மக்கள் கேட்கும் கேள்விகள்', sources: 'ஆதாரங்கள்', related: 'இதையும் படியுங்கள்', updated: 'புதுப்பித்தது', fig: 'படம்', illus: 'எங்கள் விளக்கப் படம், அளவுக்கு ஏற்ப வரையப்படவில்லை' },
  te: { hub: 'రాసివాణి చరిత్ర', hub_title: 'రాసివాణి చరిత్ర: దక్షిణ భారత ఆలయాలు, ఆనకట్టలు, మరచిన కథలు | RasiVani', hub_desc: 'తంజావూరు బృహదీశ్వర ఆలయం, కల్లణై వంటి ప్రదేశాల నిజమైన చరిత్ర, సులభమైన చిత్రాలు, వెళ్ళే ముందు తెలుసుకోవాల్సినవి, ఆధారాలతో.', hub_lede: 'మా చరిత్ర వీడియోల పూర్తి కథ. ప్రతి పేజీలో ఏది రుజువైన చరిత్రో, ఏది సంప్రదాయ కథో విడిగా చెబుతాం.', key: 'ఒక్క చూపులో', film: 'వీడియో', play: 'వీడియో ప్లే చేయండి', watch: 'YouTubeలో చూడండి', soon: 'ఈ కథ వీడియో {date}న మా YouTube ఛానెల్‌లో వస్తుంది.', channel: 'RasiVani YouTube ఛానెల్', visit: 'వెళ్ళే ముందు', checked: '{date}న సరిచూశాం. బయలుదేరే ముందు ఆలయం / కార్యాలయం ప్రకటన చూడండి.', faq: 'తరచుగా అడిగే ప్రశ్నలు', sources: 'ఆధారాలు', related: 'ఇవి కూడా చదవండి', updated: 'నవీకరించినది', fig: 'చిత్రం', illus: 'మా వివరణ చిత్రం, కొలతల ప్రకారం గీసింది కాదు' },
  hi: { hub: 'RasiVani इतिहास', hub_title: 'RasiVani इतिहास: दक्षिण भारत के मंदिर, बाँध और भूली कहानियाँ | RasiVani', hub_desc: 'तंजावुर का बृहदेश्वर मंदिर, कल्लणै बाँध जैसी जगहों का सच्चा इतिहास, आसान चित्र, जाने से पहले की जानकारी, स्रोतों के साथ।', hub_lede: 'हमारे इतिहास वीडियो की पूरी कहानी। हर पेज पर हम अलग से बताते हैं कि क्या पक्का इतिहास है और क्या परंपरा की कथा।', key: 'एक नज़र में', film: 'वीडियो', play: 'वीडियो चलाएँ', watch: 'YouTube पर देखें', soon: 'इस कहानी का वीडियो {date} को हमारे YouTube चैनल पर आएगा।', channel: 'RasiVani YouTube चैनल', visit: 'जाने से पहले', checked: '{date} को जाँचा गया। निकलने से पहले मंदिर / कार्यालय की सूचना देख लें।', faq: 'लोग अक्सर पूछते हैं', sources: 'स्रोत', related: 'यह भी पढ़ें', updated: 'अपडेट', fig: 'चित्र', illus: 'हमारा समझाने वाला चित्र, पैमाने पर नहीं' },
  en: { hub: 'RasiVani History', hub_title: 'RasiVani History: South Indian temples, dams and forgotten stories | RasiVani', hub_desc: 'The real history of places like the Thanjavur Big Temple and the Kallanai (Grand Anicut), with simple diagrams, visitor tips and sources.', hub_lede: 'The full story behind our history films. Every page keeps proven history apart from tradition and legend.', key: 'At a glance', film: 'Video', play: 'Play video', watch: 'Watch on YouTube', soon: 'The film of this story comes to our YouTube channel on {date}.', channel: 'RasiVani on YouTube', visit: 'Before you go', checked: 'Checked on {date}. Please confirm with the temple or site office before you travel.', faq: 'Questions people ask', sources: 'Sources', related: 'Read next', updated: 'Updated', fig: 'Figure', illus: 'Our own explainer drawing, not to scale' }
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const strip = (s) => String(s).replace(/<[^>]+>/g, '');
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
const fmt = (lang, iso) => new Intl.DateTimeFormat(lang === 'en' ? 'en-IN' : `${lang}-IN`, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${iso}T00:00:00Z`));
const ytId = (u) => { const m = String(u || '').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/) || String(u || '').match(/^([\w-]{11})$/); return m ? m[1] : ''; };
const href = (lang, slug = '') => `heritage/${lang}/${slug ? `${slug}/` : ''}`;
const pre = (l) => (l === 'en' ? '' : `${l}/`);

export async function loadHeritage() {
  const dir = join(root, 'content', 'heritage');
  if (!existsSync(dir)) return [];
  const out = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.mjs')).sort()) {
    const a = (await import(pathToFileURL(join(dir, f)).href)).default;
    if (a && a.slug && (!a.publish || a.publish <= (process.env.HERITAGE_PREVIEW_UNTIL || TODAY))) out.push(a);
  }
  return out.sort((x, y) => (x.order ?? 99) - (y.order ?? 99));
}

// The film: a light YouTube embed once the id is known, otherwise a dated note with the channel link.
function filmBox(SITE, a, lang, L) {
  const U = UI[lang], v = (a.video || {})[lang] || {}, id = ytId(v.id);
  if (id) return `<figure class="video-box"><a class="video-lite" href="https://www.youtube.com/watch?v=${id}" data-yt="${id}" aria-label="${esc(U.play)}: ${esc(L.h1)}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${esc(L.video_alt || L.h1)}" width="480" height="360" loading="lazy"><span class="video-play" aria-hidden="true">▶</span></a><figcaption><a href="https://www.youtube.com/watch?v=${id}">${esc(U.watch)} →</a></figcaption></figure>`;
  const ch = SITE.youtubeByLang[lang] || SITE.social.youtube;
  const when = v.date && v.date > TODAY ? fill(U.soon, { date: fmt(lang, v.date) }) : '';
  return `<p class="note heritage-soon">▶ ${esc(when)} <a href="${ch}" rel="noopener" target="_blank">${esc(U.channel)} →</a></p>`;
}

function page(ctx, a, lang, all) {
  const { SITE, layout, write } = ctx;
  const L = a.text[lang], U = UI[lang];
  const path = href(lang, a.slug), url = `${SITE.url}/${path}`;
  const langs = HERITAGE_LANGS.filter((l) => a.text[l]);
  const id = ytId(((a.video || {})[lang] || {}).id);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': `${url}#article`, headline: L.h1, description: L.desc, inLanguage: lang, datePublished: a.publish, dateModified: a.updated || a.publish,
      author: { '@id': `${SITE.url}/#org` }, publisher: { '@id': `${SITE.url}/#org` }, mainEntityOfPage: url, image: `${SITE.url}/icons/og.png`,
      about: a.place ? { '@type': a.place.type || 'Place', name: L.place || a.place.name, address: a.place.address, geo: { '@type': 'GeoCoordinates', latitude: a.place.lat, longitude: a.place.lon } } : undefined,
      citation: (L.sources || []).map((s) => ({ '@type': 'CreativeWork', name: strip(s) })) },
    ...(id ? [{ '@type': 'VideoObject', name: L.video_alt || L.h1, description: L.desc, inLanguage: lang, thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, uploadDate: ((a.video || {})[lang] || {}).date || a.publish, embedUrl: `https://www.youtube-nocookie.com/embed/${id}`, contentUrl: `https://www.youtube.com/watch?v=${id}` }] : []),
    ...(L.faq && L.faq.length ? [{ '@type': 'FAQPage', mainEntity: L.faq.map(([q, ans]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(ans) } })) }] : []),
    { '@type': 'BreadcrumbList', itemListElement: [[SITE.name, `${SITE.url}/`], [U.hub, `${SITE.url}/${href(lang)}`], [L.h1, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }
  ] };
  const others = all.filter((x) => x.slug !== a.slug && x.text[lang]).map((x) => [href(lang, x.slug), x.text[lang].h1]);
  const related = [...others, ...(L.related || [])];
  const body = `<article class="prose learn heritage">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${pre(lang) || './'}">${esc(SITE.name)}</a> › <a href="${href(lang)}">${esc(U.hub)}</a></nav>
<p class="heritage-kicker">${esc(U.hub)}</p>
<h1>${esc(L.h1)}</h1>
<p class="lede">${esc(L.lede)}</p>
<p class="note"><small>${esc(U.updated)}: <time datetime="${a.updated || a.publish}">${esc(fmt(lang, a.updated || a.publish))}</time> · ${esc(SITE.name)}</small></p>
${L.key ? `<div class="key-facts"><strong>${esc(U.key)}</strong><ul>${L.key.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : ''}
${filmBox(SITE, a, lang, L)}
${L.sections.map((s) => `<h2 id="${s.id || ''}">${esc(s.h)}</h2>\n${s.html}`).join('\n')}
${L.visit ? `<section class="heritage-visit"><h2>${esc(U.visit)}</h2><div class="table-wrap"><table><tbody>${L.visit.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${v}</td></tr>`).join('')}</tbody></table></div><p class="note"><small>${esc(fill(U.checked, { date: fmt(lang, a.checked || a.updated || a.publish) }))}</small></p></section>` : ''}
</article>
${L.faq && L.faq.length ? `<section class="block prose-block faq"><h2>${esc(U.faq)}</h2>${L.faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${ans}</p></details>`).join('')}</section>` : ''}
${related.length ? `<section class="block prose-block"><h2>${esc(U.related)}</h2><ul class="guide-links">${related.map(([h, n]) => `<li><a href="${h}">${esc(n)}</a></li>`).join('')}</ul></section>` : ''}
${L.sources ? `<section class="block prose-block sources"><h2>${esc(U.sources)}</h2><ol>${L.sources.map((s) => `<li>${s}</li>`).join('')}</ol></section>` : ''}
<script>document.querySelectorAll('.video-lite').forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.yt+'?autoplay=1&rel=0';f.title=a.getAttribute('aria-label');f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';f.allowFullscreen=true;a.replaceWith(f);});});</script>`;
  write(`${path}index.html`, layout({
    page: 'heritage', file: path, lang, base: '../../../', fixed: true, title: esc(`${L.title || L.h1} | ${SITE.name}`), description: L.desc, keywords: L.keywords || '',
    alternates: langs.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${href(l, a.slug)}">`).join('') + `\n<link rel="alternate" hreflang="x-default" href="${SITE.url}/${href(langs.includes('en') ? 'en' : langs[0], a.slug)}">`,
    langMap: Object.fromEntries(globalThis.I18N.LANGS.map((l) => [l.code, a.text[l.code] ? href(l.code, a.slug) : href(HERITAGE_LANGS.includes(l.code) ? l.code : 'en')])),
    head: `<script type="application/ld+json">${JSON.stringify(ld)}</script>`, body
  }));
  return path;
}

function hub(ctx, lang, all) {
  const { SITE, layout, write } = ctx;
  const U = UI[lang], path = href(lang);
  const items = all.filter((a) => a.text[lang]);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': `${SITE.url}/${path}#page`, url: `${SITE.url}/${path}`, name: U.hub, description: U.hub_desc, inLanguage: lang, isPartOf: { '@id': `${SITE.url}/#website` } },
    { '@type': 'ItemList', itemListElement: items.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.text[lang].h1, url: `${SITE.url}/${href(lang, a.slug)}` })) }
  ] };
  const body = `<section class="hero" style="grid-template-columns:1fr;padding-bottom:16px"><div><h1>${esc(U.hub)}</h1><p class="lede">${esc(U.hub_lede)}</p></div></section>
<section class="services learn-list">${items.map((a) => `<a href="${href(lang, a.slug)}"><h3>${esc(a.text[lang].h1)}</h3><p>${esc(a.text[lang].card || a.text[lang].desc)}</p></a>`).join('')}</section>`;
  write(`${path}index.html`, layout({
    page: 'heritage', file: path, lang, base: '../../', fixed: true, title: esc(U.hub_title), description: U.hub_desc,
    alternates: HERITAGE_LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${href(l)}">`).join('') + `\n<link rel="alternate" hreflang="x-default" href="${SITE.url}/${href('en')}">`,
    langMap: Object.fromEntries(globalThis.I18N.LANGS.map((l) => [l.code, href(HERITAGE_LANGS.includes(l.code) ? l.code : 'en')])),
    head: `<script type="application/ld+json">${JSON.stringify(ld)}</script>`, body
  }));
  return path;
}

// Returns { urls } like the other builders called from tools/build.mjs.
export async function buildHeritage(ctx) {
  const all = await loadHeritage();
  const urls = [];
  if (!all.length) return { urls };
  for (const lang of HERITAGE_LANGS) {
    for (const a of all.filter((x) => x.text[lang])) urls.push(page(ctx, a, lang, all));
    urls.push(hub(ctx, lang, all));
  }
  return { urls };
}
