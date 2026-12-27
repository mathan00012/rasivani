// One RasiVani brand across the website, the 4 YouTube channels and social media (27 Dec 2026, Maddy:
// "everything has to be connected").
//   - CHANNELS / PROFILES: the single list of official accounts (also used for Organization sameAs in build.mjs)
//   - followNav(lang): footer "Follow RasiVani" row on every page, own language's channel first
//   - buildAbout(ctx): /about-rasivani/<lang>/ in ta, te, hi, en: who we are, what we make, which channel covers what
// YouTube channel descriptions and links point back to these about pages.

export const CHANNELS = [
  { lang: 'ta', id: 'UCP7vydyk_FHbQQ4vU_iYu8Q', url: 'https://www.youtube.com/@rasivani.official', name: 'தமிழ்' },
  { lang: 'te', id: 'UCPW0rOWE95Fut6k1c_H4yMg', url: 'https://www.youtube.com/@rasivani.telugu', name: 'తెలుగు' },
  { lang: 'hi', id: 'UCnPvu-ywy99kBT0BVwPIp2A', url: 'https://www.youtube.com/@RasiVani-hindi', name: 'हिन्दी' },
  { lang: 'en', id: 'UCZ61TWmgl1IcwT5lh_g1vHw', url: 'https://www.youtube.com/@rasivani.english', name: 'English' }
];
export const PROFILES = {
  facebook: 'https://www.facebook.com/rasivani.official',
  x: 'https://x.com/rasivani_off',
  pinterest: 'https://www.pinterest.com/rasivaniofficial/',
  whatsapp: 'https://whatsapp.com/channel/0029Vb9Q7Cw65yD8xqFxLT1h',
  sharechat: 'https://sharechat.com/profile/rasivani'
};
export const BRAND_LANGS = ['ta', 'te', 'hi', 'en'];
export const aboutHref = (l) => `about-rasivani/${BRAND_LANGS.includes(l) ? l : 'en'}/`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const FOLLOW = { ta: 'RasiVani-ஐப் பின்தொடருங்கள்', te: 'RasiVaniని ఫాలో అవ్వండి', hi: 'RasiVani को फ़ॉलो करें', en: 'Follow RasiVani', kn: 'RasiVani ಅನುಸರಿಸಿ', ml: 'RasiVani പിന്തുടരൂ', mr: 'RasiVani ला फॉलो करा', bn: 'RasiVani অনুসরণ করুন', gu: 'RasiVani ને ફોલો કરો', or: 'RasiVani ଅନୁସରଣ କରନ୍ତୁ' };
const ABOUT_LINK = { ta: 'RasiVani பற்றி', te: 'RasiVani గురించి', hi: 'RasiVani के बारे में', en: 'About RasiVani' };

export function followNav(lang) {
  const chans = [...CHANNELS].sort((a, b) => (b.lang === lang) - (a.lang === lang));
  const links = [...chans.map((c) => [`YouTube · ${c.name}`, c.url]), ['Facebook', PROFILES.facebook], ['X', PROFILES.x], ['Pinterest', PROFILES.pinterest], ['WhatsApp', PROFILES.whatsapp], ['ShareChat', PROFILES.sharechat]];
  const about = `<a href="${aboutHref(lang)}">${esc(ABOUT_LINK[lang] || ABOUT_LINK.en)} →</a>`;
  return `<nav class="foot-social" aria-label="${esc(FOLLOW[lang] || FOLLOW.en)}"><strong>${esc(FOLLOW[lang] || FOLLOW.en)}:</strong>${links.map(([n, u]) => `<a href="${u}" rel="me noopener" target="_blank">${esc(n)}</a>`).join('')}${about}</nav>`;
}

// ---------- About pages ----------
const TXT = {
  ta: {
    title: 'RasiVani பற்றி: ஜாதகம், ராசி பலன், வரலாற்று வீடியோக்கள், எங்கள் சேனல்கள் | RasiVani',
    desc: 'RasiVani என்பது தமிழ், தெலுங்கு, இந்தி, ஆங்கிலம் உட்பட 10 மொழிகளில் இலவச ஜாதகம், திருமணப் பொருத்தம், பஞ்சாங்கம், தினசரி ராசி பலன், இந்திய வரலாற்றுக் கதைகள் தரும் தளம். எங்கள் 4 YouTube சேனல்கள், சமூக ஊடகங்கள் இங்கே.',
    h1: 'RasiVani பற்றி',
    lede: 'RasiVani ஒரு குடும்பம் போல: ஒரு இணையதளம், நான்கு மொழி YouTube சேனல்கள், சமூக ஊடகப் பக்கங்கள். எல்லாம் ஒரே நோக்கத்துக்கு: நம் பாரம்பரியத்தை எளிய மொழியில், உண்மையோடு, இலவசமாகச் சொல்வது.',
    what_h: 'நாங்கள் என்ன செய்கிறோம்',
    what: ['<b>இலவசக் கருவிகள்:</b> ஜாதகம் (ராசி, நவாம்சம், தசை), திருமணப் பொருத்தம் (10 பொருத்தங்கள்), பஞ்சாங்கம், ராகு காலம், தினசரி ராசி பலன், 2027 ராசி பலன்.', '<b>RasiVani வரலாறு:</b> தஞ்சை பெரிய கோயில், கல்லணை போன்ற இடங்களின் உண்மை வரலாறு, வீடியோவும் கட்டுரையும்.', '<b>ஜாதக அறிக்கைகள்:</b> விரும்புவோருக்கு விரிவான கட்டண அறிக்கைகள் (₹49 முதல்).'],
    ch_h: 'எங்கள் YouTube சேனல்கள்', ch_lede: 'ஒவ்வொரு மொழிக்கும் தனி சேனல். அதே கதை, அந்த மொழியிலேயே எழுதி, அந்த மொழிக் குரலில்.',
    ch_cover: 'தினசரி ராசி பலன் Shorts, RasiVani வரலாறு ஆவணப் படங்கள், 2027 ராசி வீடியோக்கள்',
    soc_h: 'சமூக ஊடகங்களில்', soc: 'தினசரி ராசி பலன் அட்டைகள், வீடியோ அறிவிப்புகள், புதிய கட்டுரைகள்.',
    rules_h: 'எங்கள் விதிகள்', rules: ['ஜோதிடத்தை பாரம்பரிய நம்பிக்கையாகச் சொல்கிறோம்; மருத்துவ, நிதி, சட்ட ஆலோசனையாக அல்ல.', 'வரலாற்றில் எது உறுதி, எது மரபுக் கதை என்று பிரித்துச் சொல்கிறோம்; ஒவ்வொரு கட்டுரைக்கும் ஆதாரங்கள் உண்டு.', 'உங்கள் பிறந்த விவரங்கள் உங்கள் உலாவியிலேயே கணக்கிடப்படும்; நாங்கள் சேமிப்பதில்லை.', 'உண்மையான வாடிக்கையாளர் கருத்துகள் மட்டுமே; போலி விமர்சனங்கள் இல்லை.'],
    who_h: 'யார் நடத்துகிறார்கள்', contact: 'தொடர்புக்கு'
  },
  te: {
    title: 'RasiVani గురించి: జాతకం, రాశి ఫలాలు, చరిత్ర వీడియోలు, మా ఛానెల్స్ | RasiVani',
    desc: 'RasiVani తెలుగు, తమిళం, హిందీ, ఇంగ్లీష్ సహా 10 భాషల్లో ఉచిత జాతకం, వివాహ పొంతన, పంచాంగం, రోజువారీ రాశి ఫలాలు, భారత చరిత్ర కథలు అందిస్తుంది. మా 4 YouTube ఛానెల్స్, సోషల్ మీడియా ఇక్కడ.',
    h1: 'RasiVani గురించి',
    lede: 'RasiVani ఒక కుటుంబం లాంటిది: ఒక వెబ్‌సైట్, నాలుగు భాషల YouTube ఛానెల్స్, సోషల్ మీడియా పేజీలు. అన్నిటి లక్ష్యం ఒక్కటే: మన సంప్రదాయాన్ని సులభమైన భాషలో, నిజాయితీగా, ఉచితంగా చెప్పడం.',
    what_h: 'మేం ఏం చేస్తాం',
    what: ['<b>ఉచిత సాధనాలు:</b> జాతకం (రాశి, నవాంశ, దశ), వివాహ పొంతన (10 కూటాలు), పంచాంగం, రాహు కాలం, రోజువారీ రాశి ఫలాలు, 2027 రాశి ఫలాలు.', '<b>RasiVani చరిత్ర:</b> తంజావూరు బృహదీశ్వర ఆలయం, కల్లణై వంటి ప్రదేశాల నిజమైన చరిత్ర, వీడియో + వ్యాసం.', '<b>జాతక నివేదికలు:</b> కోరుకునే వారికి వివరమైన చెల్లింపు నివేదికలు (₹49 నుంచి).'],
    ch_h: 'మా YouTube ఛానెల్స్', ch_lede: 'ప్రతి భాషకు వేరే ఛానెల్. అదే కథ, ఆ భాషలోనే రాసి, ఆ భాష గొంతుతో.',
    ch_cover: 'రోజువారీ రాశి ఫలాల Shorts, RasiVani చరిత్ర డాక్యుమెంటరీలు, 2027 రాశి వీడియోలు',
    soc_h: 'సోషల్ మీడియాలో', soc: 'రోజువారీ రాశి ఫలాల కార్డులు, వీడియో ప్రకటనలు, కొత్త వ్యాసాలు.',
    rules_h: 'మా నియమాలు', rules: ['జ్యోతిషాన్ని సంప్రదాయ విశ్వాసంగా చెబుతాం; వైద్య, ఆర్థిక, న్యాయ సలహాగా కాదు.', 'చరిత్రలో ఏది రుజువో, ఏది సంప్రదాయ కథో విడిగా చెబుతాం; ప్రతి వ్యాసానికి ఆధారాలు ఉంటాయి.', 'మీ పుట్టిన వివరాలు మీ బ్రౌజర్‌లోనే లెక్కిస్తాం; మేం దాచుకోం.', 'నిజమైన కస్టమర్ అభిప్రాయాలే; నకిలీ రివ్యూలు ఉండవు.'],
    who_h: 'ఎవరు నడుపుతున్నారు', contact: 'సంప్రదించండి'
  },
  hi: {
    title: 'RasiVani के बारे में: कुंडली, राशिफल, इतिहास वीडियो, हमारे चैनल | RasiVani',
    desc: 'RasiVani हिंदी, तमिल, तेलुगु, अंग्रेज़ी समेत 10 भाषाओं में मुफ़्त कुंडली, गुण मिलान, पंचांग, रोज़ का राशिफल और भारतीय इतिहास की कहानियाँ देता है। हमारे 4 YouTube चैनल और सोशल मीडिया यहाँ।',
    h1: 'RasiVani के बारे में',
    lede: 'RasiVani एक परिवार जैसा है: एक वेबसाइट, चार भाषाओं के YouTube चैनल और सोशल मीडिया पेज। सबका एक ही मक़सद: अपनी परंपरा को आसान भाषा में, सच्चाई के साथ, मुफ़्त में बताना।',
    what_h: 'हम क्या करते हैं',
    what: ['<b>मुफ़्त टूल:</b> कुंडली (राशि, नवांश, दशा), विवाह मिलान, पंचांग, राहु काल, चौघड़िया, रोज़ का राशिफल, राशिफल 2027।', '<b>RasiVani इतिहास:</b> तंजावुर का बृहदेश्वर मंदिर, कल्लणै बाँध जैसी जगहों का सच्चा इतिहास, वीडियो और लेख।', '<b>कुंडली रिपोर्ट:</b> जो चाहें उनके लिए विस्तृत पेड रिपोर्ट (₹49 से)।'],
    ch_h: 'हमारे YouTube चैनल', ch_lede: 'हर भाषा का अलग चैनल। वही कहानी, उसी भाषा में लिखी और उसी भाषा की आवाज़ में।',
    ch_cover: 'रोज़ के राशिफल Shorts, RasiVani इतिहास डॉक्यूमेंट्री, 2027 राशि वीडियो',
    soc_h: 'सोशल मीडिया पर', soc: 'रोज़ के राशिफल कार्ड, नए वीडियो और नए लेखों की सूचना।',
    rules_h: 'हमारे नियम', rules: ['ज्योतिष को हम परंपरा और आस्था के रूप में बताते हैं, चिकित्सा, वित्त या क़ानूनी सलाह के रूप में नहीं।', 'इतिहास में क्या पक्का है और क्या परंपरा की कथा, यह अलग से बताते हैं; हर लेख में स्रोत होते हैं।', 'आपकी जन्म जानकारी आपके ब्राउज़र में ही गिनी जाती है; हम उसे सेव नहीं करते।', 'सिर्फ़ असली ग्राहकों की राय; नकली रिव्यू नहीं।'],
    who_h: 'कौन चलाता है', contact: 'संपर्क'
  },
  en: {
    title: 'About RasiVani: free jathagam, daily rasi palan, history films and our channels | RasiVani',
    desc: 'RasiVani offers free jathagam (birth charts), marriage porutham, panchangam, daily rasi palan and true stories from Indian history in 10 languages, with YouTube channels in Tamil, Telugu, Hindi and English. All our official channels and pages in one place.',
    h1: 'About RasiVani',
    lede: 'RasiVani is one family: a website, four language YouTube channels and our social pages. They all share one aim: to explain Indian tradition in simple language, honestly, and for free.',
    what_h: 'What we make',
    what: ['<b>Free tools:</b> jathagam / kundli (rasi and navamsa charts, dasha), marriage porutham (10 poruthams), panchangam, Rahu kalam, daily rasi palan and the 2027 yearly rasi palan.', '<b>RasiVani History:</b> the real history of places like the Thanjavur Big Temple and the Kallanai, as films and articles.', '<b>Reports:</b> detailed paid reports for those who want them (from ₹49).'],
    ch_h: 'Our YouTube channels', ch_lede: 'One channel per language. The same story, written natively in that language and told in that language\'s voice.',
    ch_cover: 'Daily rasi palan Shorts, RasiVani History documentaries, 2027 rasi films',
    soc_h: 'On social media', soc: 'Daily rasi palan cards, new video alerts and new articles.',
    rules_h: 'Our rules', rules: ['Astrology is presented as cultural tradition, not as medical, financial or legal advice.', 'In history we keep proven facts apart from tradition and legend, and every article lists its sources.', 'Your birth details are calculated in your own browser; we do not store them.', 'Only genuine customer reviews; never fabricated ones.'],
    who_h: 'Who runs it', contact: 'Contact'
  }
};
const CH_NAME = { ta: 'RasiVani தமிழ்', te: 'RasiVani తెలుగు', hi: 'RasiVani हिन्दी', en: 'RasiVani English' };

export function buildAbout({ SITE, layout, write }) {
  const urls = [];
  for (const lang of BRAND_LANGS) {
    const t = TXT[lang], path = aboutHref(lang), url = `${SITE.url}/${path}`;
    const chans = [...CHANNELS].sort((a, b) => (b.lang === lang) - (a.lang === lang));
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'AboutPage', '@id': `${url}#page`, url, name: t.h1, description: t.desc, inLanguage: lang, isPartOf: { '@id': `${SITE.url}/#website` }, about: { '@id': `${SITE.url}/#org` } },
      { '@type': 'ItemList', name: t.ch_h, itemListElement: chans.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: CH_NAME[c.lang], url: c.url })) }
    ] };
    const body = `<article class="prose learn heritage">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${lang === 'en' ? './' : `${lang}/`}">${esc(SITE.name)}</a> › <span>${esc(t.h1)}</span></nav>
<h1>${esc(t.h1)}</h1>
<p class="lede">${esc(t.lede)}</p>
<h2>${esc(t.what_h)}</h2>
<ul>${t.what.map((x) => `<li>${x}</li>`).join('')}</ul>
<h2>${esc(t.ch_h)}</h2>
<p>${esc(t.ch_lede)}</p>
<ul class="brand-channels">${chans.map((c) => `<li><a href="${c.url}" rel="me noopener" target="_blank"><b>${esc(CH_NAME[c.lang])}</b></a> · YouTube<br><small>${esc(TXT[c.lang].ch_cover)}</small></li>`).join('')}</ul>
<h2>${esc(t.soc_h)}</h2>
<p>${esc(t.soc)}</p>
<ul class="brand-channels">${[['Facebook', PROFILES.facebook, 'facebook.com/rasivani.official'], ['X', PROFILES.x, '@rasivani_off'], ['Pinterest', PROFILES.pinterest, '@rasivaniofficial'], ['WhatsApp', PROFILES.whatsapp, 'RasiVani channel'], ['ShareChat', PROFILES.sharechat, 'rasivani']].map(([n, u, h]) => `<li><a href="${u}" rel="me noopener" target="_blank"><b>${n}</b></a> · ${esc(h)}</li>`).join('')}</ul>
<h2>${esc(t.rules_h)}</h2>
<ul>${t.rules.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>${esc(t.who_h)}</h2>
<p>${SITE.seller}, ${esc(SITE.address)}. ${esc(t.contact)}: <a href="mailto:${SITE.email}">${SITE.email}</a></p>
</article>`;
    write(`${path}index.html`, layout({
      page: 'info', file: path, lang, base: '../../', fixed: true, title: esc(t.title), description: t.desc,
      alternates: BRAND_LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${aboutHref(l)}">`).join('') + `\n<link rel="alternate" hreflang="x-default" href="${SITE.url}/${aboutHref('en')}">`,
      langMap: Object.fromEntries(globalThis.I18N.LANGS.map((l) => [l.code, aboutHref(l.code)])),
      head: `<script type="application/ld+json">${JSON.stringify(ld)}</script>`, body
    }));
    urls.push(path);
  }
  return { urls };
}
