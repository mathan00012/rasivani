// Builds the reviews page, one per report language: /reviews/<lang>/
//   - live list of genuine buyer reviews (approved by hand, consent given) from /api/reviews, filled in by js/reviews.js
//   - an honest empty state while there are none. We never write reviews ourselves, and our own test purchases never count.
//   - what each of the 10 reports contains, with the real price (lib/rv-pay.js) and a link to its free preview
//   - how reviews are checked (negative ones are published too), delivery and refunds, and the feedback box
// Report names and descriptions come from the report pages' own text (js/rt/<lang>.js), so the two never disagree.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { PRICES } from '../lib/rv-pay.js';
import { feedbackBox } from './funnel.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const asset = (f) => `${f}?v=${createHash('sha1').update(readFileSync(join(root, f))).digest('hex').slice(0, 10)}`;
export const LANGS = ['ta', 'te', 'hi', 'en'];
export const ORDER = ['complete', 'muhurtham', 'couple', 'star', 'birth', 'career', 'jobs', 'marriage', 'naming', 'abroad'];
export const href = (l) => `reviews/${l}/`;

const box = { window: {} };
vm.createContext(box);
for (const l of LANGS) for (const d of ['rt', 'rt3']) {
  try { vm.runInContext(readFileSync(join(root, 'js', d, `${l}.js`), 'utf8'), box); } catch (e) { if (e.code !== 'ENOENT') throw e; }
}
const RT = box.window.RT;

const T = {
  ta: {
    nav: 'வாடிக்கையாளர் கருத்துகள்', title: 'RasiVani அறிக்கைகள்: உண்மையான கருத்துகள், உள்ளே என்ன இருக்கும்',
    desc: 'RasiVani ஜாதக அறிக்கைகளை வாங்கியவர்களின் உண்மையான கருத்துகள், ஒவ்வொரு அறிக்கையிலும் என்ன இருக்கும், விலை, டெலிவரி, ரீஃபண்ட் விவரம்.',
    h1: 'கருத்துகள் & ஒவ்வொரு அறிக்கையிலும் என்ன இருக்கும்',
    lede: 'இங்கே வருவது அறிக்கை வாங்கியவர்கள் எழுதிய கருத்துகள் மட்டுமே. நாங்கள் எந்தக் கருத்தையும் எழுதுவதில்லை.',
    empty: 'இன்னும் வெளியிடப்பட்ட வாடிக்கையாளர் கருத்து எதுவும் இல்லை. முதல் கருத்துகள் வந்ததும் இங்கே தெரியும், நல்லதோ குறையோ.',
    avg: 'சராசரி மதிப்பீடு', of: 'கருத்துகள்', reply: 'RasiVani பதில்', anon: 'பெயர் இல்லை',
    inside_h: 'ஒவ்வொரு அறிக்கையிலும் என்ன இருக்கும்', inside_p: 'ஒவ்வொரு அறிக்கைக்கும் ஒரு கற்பனை நபருக்கான முழு மாதிரி உண்டு. எல்லா அறிக்கைகளும் உங்கள் பிறந்த தேதி, நேரம், இடத்திலிருந்து உங்கள் உலாவியிலேயே கணக்கிடப்படுகின்றன. வாங்குவதற்கு முன் இலவச முன்னோட்டம் பார்க்கலாம்.',
    sample: 'மாதிரி அறிக்கையைப் பாருங்கள்',
    preview: 'இலவச முன்னோட்டம்', once: 'ஒரு முறை கட்டணம்',
    how_h: 'கருத்துகளை எப்படிக் கையாளுகிறோம்',
    how: ['அறிக்கை வாங்கியவர் மட்டுமே, அவருடைய அறிக்கைப் பக்கத்திலிருந்து கருத்து எழுத முடியும்.', 'குறைந்த மதிப்பீடுகளும் குறைகளும் அப்படியே வெளியிடப்படும்.', 'தனிப்பட்ட விவரம் (தொலைபேசி, மின்னஞ்சல், பிறந்த விவரம்), தவறான வார்த்தைகள், விளம்பரம் உள்ள கருத்துகள் மட்டும் நீக்கப்படும்.', 'எங்கள் சொந்தச் சோதனை வாங்குதல்கள் கருத்துகளாகக் கணக்கிடப்படுவதில்லை.', 'நீங்கள் ஒப்புதல் தந்தால் மட்டுமே உங்கள் கருத்து வெளியிடப்படும்; பெயர் விருப்பம்.'],
    del_h: 'டெலிவரி & ரீஃபண்ட்', del: 'பணம் செலுத்தியதும் அறிக்கை உடனே திரையில் தெரியும், PDF பதிவிறக்கமாகும், மின்னஞ்சலிலும் வரும். அறிக்கை கிடைக்கவில்லை அல்லது இரண்டு முறை பணம் போனால் முழுப் பணமும் திருப்பித் தரப்படும்.',
    refund: 'ரீஃபண்ட் கொள்கை', support: 'உதவி தேவையா? உங்கள் பேமெண்ட் ID-யுடன் எழுதுங்கள்:'
  },
  te: {
    nav: 'కస్టమర్ సమీక్షలు', title: 'RasiVani నివేదికలు: నిజమైన సమీక్షలు, లోపల ఏముంటుంది',
    desc: 'RasiVani జాతక నివేదికలు కొన్నవారి నిజమైన సమీక్షలు, ప్రతి నివేదికలో ఏముంటుంది, ధర, డెలివరీ, రీఫండ్ వివరాలు.',
    h1: 'సమీక్షలు & ప్రతి నివేదికలో ఏముంటుంది',
    lede: 'ఇక్కడ నివేదిక కొన్నవారు రాసిన సమీక్షలు మాత్రమే ఉంటాయి. మేము ఏ సమీక్షనూ రాయము.',
    empty: 'ఇంకా ప్రచురించిన కస్టమర్ సమీక్షలు లేవు. మొదటి సమీక్షలు రాగానే, మంచివైనా లోపాలు చెప్పేవైనా, ఇక్కడ కనిపిస్తాయి.',
    avg: 'సగటు రేటింగ్', of: 'సమీక్షలు', reply: 'RasiVani జవాబు', anon: 'అనామకం',
    inside_h: 'ప్రతి నివేదికలో ఏముంటుంది', inside_p: 'ప్రతి నివేదికకు ఒక కల్పిత వ్యక్తి కోసం పూర్తి నమూనా ఉంది. అన్ని నివేదికలు మీ పుట్టిన తేదీ, సమయం, స్థలం నుంచి మీ బ్రౌజర్‌లోనే లెక్కిస్తారు. కొనే ముందు ఉచిత ప్రివ్యూ చూడవచ్చు.',
    sample: 'నమూనా నివేదిక చూడండి',
    preview: 'ఉచిత ప్రివ్యూ', once: 'ఒకేసారి చెల్లింపు',
    how_h: 'సమీక్షలను ఎలా చూస్తాం',
    how: ['నివేదిక కొన్నవారు మాత్రమే, వారి నివేదిక పేజీ నుంచి సమీక్ష రాయగలరు.', 'తక్కువ రేటింగ్‌లు, లోపాలు చెప్పే సమీక్షలు కూడా అలాగే ప్రచురిస్తాం.', 'వ్యక్తిగత వివరాలు (ఫోన్, ఇమెయిల్, జనన వివరాలు), దుర్భాష, ప్రకటనలు ఉన్నవి మాత్రమే తొలగిస్తాం.', 'మా సొంత పరీక్ష కొనుగోళ్లు సమీక్షలుగా లెక్కించము.', 'మీరు అనుమతిస్తేనే మీ సమీక్ష ప్రచురిస్తాం; పేరు ఐచ్ఛికం.'],
    del_h: 'డెలివరీ & రీఫండ్', del: 'చెల్లించిన వెంటనే నివేదిక తెరపై కనిపిస్తుంది, PDF డౌన్‌లోడ్ అవుతుంది, ఇమెయిల్‌లోనూ వస్తుంది. నివేదిక అందకపోతే లేదా రెండుసార్లు డబ్బు పోతే పూర్తి డబ్బు తిరిగి ఇస్తాం.',
    refund: 'రీఫండ్ విధానం', support: 'సహాయం కావాలా? మీ పేమెంట్ IDతో రాయండి:'
  },
  hi: {
    nav: 'ग्राहक समीक्षाएं', title: 'RasiVani रिपोर्ट: असली समीक्षाएं, रिपोर्ट में क्या है',
    desc: 'RasiVani कुंडली रिपोर्ट खरीदने वालों की असली समीक्षाएं, हर रिपोर्ट में क्या है, कीमत, डिलीवरी और रिफंड की जानकारी।',
    h1: 'समीक्षाएं और हर रिपोर्ट में क्या है',
    lede: 'यहां सिर्फ़ रिपोर्ट खरीदने वालों की लिखी समीक्षाएं आती हैं। हम कोई समीक्षा खुद नहीं लिखते।',
    empty: 'अभी तक कोई प्रकाशित ग्राहक समीक्षा नहीं है। पहली समीक्षाएं आते ही यहां दिखेंगी, अच्छी हों या कमी बताने वाली।',
    avg: 'औसत रेटिंग', of: 'समीक्षाएं', reply: 'RasiVani का जवाब', anon: 'अनाम',
    inside_h: 'हर रिपोर्ट में क्या है', inside_p: 'हर रिपोर्ट का एक काल्पनिक व्यक्ति के लिए पूरा नमूना है। सभी रिपोर्ट आपकी जन्म तिथि, समय और स्थान से आपके ब्राउज़र में ही बनती हैं। खरीदने से पहले मुफ़्त झलक देख सकते हैं।',
    sample: 'नमूना रिपोर्ट देखें',
    preview: 'मुफ़्त झलक', once: 'एक बार भुगतान',
    how_h: 'हम समीक्षाओं को कैसे संभालते हैं',
    how: ['सिर्फ़ रिपोर्ट खरीदने वाले ही अपनी रिपोर्ट के पेज से समीक्षा लिख सकते हैं।', 'कम रेटिंग और कमियां बताने वाली समीक्षाएं भी वैसे ही प्रकाशित होती हैं।', 'सिर्फ़ निजी जानकारी (फ़ोन, ईमेल, जन्म विवरण), अपशब्द या विज्ञापन वाली समीक्षाएं हटाई जाती हैं।', 'हमारी अपनी टेस्ट खरीद को समीक्षा नहीं गिना जाता।', 'आपकी सहमति होने पर ही समीक्षा प्रकाशित होती है; नाम देना ज़रूरी नहीं।'],
    del_h: 'डिलीवरी और रिफंड', del: 'भुगतान के तुरंत बाद रिपोर्ट स्क्रीन पर दिखती है, PDF डाउनलोड होती है और ईमेल पर भी आती है। रिपोर्ट न मिले या दो बार पैसा कटे तो पूरा पैसा वापस मिलता है।',
    refund: 'रिफंड नीति', support: 'मदद चाहिए? अपनी पेमेंट ID के साथ लिखें:'
  },
  en: {
    nav: 'Customer reviews', title: 'RasiVani reports: genuine reviews and what is inside each report',
    desc: 'Genuine reviews from people who bought RasiVani horoscope reports, what each report contains, prices, delivery and refunds.',
    h1: 'Reviews, and what is inside each report',
    lede: 'Only people who bought a report can write a review here. We never write reviews ourselves.',
    empty: 'There are no published customer reviews yet. The first ones will appear here as they come in, good or bad.',
    avg: 'Average rating', of: 'reviews', reply: 'Reply from RasiVani', anon: 'Anonymous',
    inside_h: 'What is inside each report', inside_p: 'Each report has a full sample made for a fictional person. Every report is worked out in your browser from your own birth date, time and place. You can see a free preview before you pay.',
    sample: 'See a sample report',
    preview: 'Free preview', once: 'one-time payment',
    how_h: 'How we handle reviews',
    how: ['Only buyers can write a review, from their own report page.', 'Low ratings and criticism are published as they are.', 'We remove only personal details (phone, email, birth details), abuse and advertising.', 'Our own test purchases never count as reviews.', 'Your review is published only if you agree; your name is optional.'],
    del_h: 'Delivery and refunds', del: 'Right after payment the report appears on screen, a PDF downloads and a copy is emailed to you. If a report never reaches you, or you were charged twice, we refund the full amount.',
    refund: 'Refund policy', support: 'Need help? Write with your payment ID to'
  }
};
export const footLinks = (lang) => (T[lang] ? `<a href="${href(lang)}" data-paid>${esc(T[lang].nav)}</a>` : '');

function page({ SITE, layout, write }, lang) {
  const t = T[lang], rt = Object.assign({}, RT.en, RT[lang]), path = href(lang);
  const cards = ORDER.map((k) => `<article class="rv-prod" id="r-${k}"><h3>${esc(rt[`title_${k}`])}</h3><p>${esc(rt[`desc_${k}`])}</p>
    <p class="price"><b>₹${PRICES[k] / 100}</b> · ${esc(t.once)}${rt[`pages_${k}`] ? ` · ${esc(rt[`pages_${k}`])}` : ''}</p>
    <p class="cta-row"><a class="btn" href="reports?sample=${k}&amp;lang=${lang}">${esc(t.sample)} →</a> <a class="btn btn-secondary" href="reports?report=${k}&amp;lang=${lang}&amp;from=reviews">${esc(t.preview)}</a></p></article>`).join('');
  const body = `<section class="hero"><div>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${lang === 'en' ? './' : `${lang}/`}">${esc(SITE.name)}</a> › ${esc(t.nav)}</nav>
  <h1>${esc(t.h1)}</h1><p class="lede">${esc(t.lede)}</p></div></section>
<section class="block rv-live" id="rv-live" data-lang="${lang}"><p class="rv-empty">${esc(t.empty)}</p></section>
<section class="block"><h2>${esc(t.inside_h)}</h2><p>${esc(t.inside_p)}</p><div class="rv-prods">${cards}</div></section>
<section class="block prose-block"><h2>${esc(t.how_h)}</h2><ul>${t.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
<section class="block prose-block"><h2>${esc(t.del_h)}</h2><p>${esc(t.del)} <a href="refund">${esc(t.refund)}</a>.</p><p>${esc(t.support)} <a href="mailto:${SITE.email}">${SITE.email}</a></p></section>
${feedbackBox(lang, `reviews-${lang}`)}
<script id="rv-text" type="application/json">${JSON.stringify({ avg: t.avg, of: t.of, reply: t.reply, anon: t.anon, empty: t.empty, names: Object.fromEntries(ORDER.map((k) => [k, rt[`title_${k}`]])) }).replace(/</g, '\\u003c')}</script>`;
  write(`${path}index.html`, layout({
    page: 'reviews', file: path, lang, base: '../../', fixed: true, title: esc(`${t.title} | ${SITE.name}`), description: t.desc,
    alternates: LANGS.map((l) => `\n<link rel="alternate" hreflang="${l}" href="${SITE.url}/${href(l)}">`).join('') + `\n<link rel="alternate" hreflang="x-default" href="${SITE.url}/${href('en')}">`,
    langMap: Object.fromEntries(LANGS.map((l) => [l, href(l)])),
    head: `<script defer src="${asset('js/reviews.js')}"></script>`, body
  }));
  return path;
}

export function buildReviews(ctx) {
  return { urls: LANGS.map((l) => page(ctx, l)) };
}
