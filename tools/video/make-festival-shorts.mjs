// Festival Shorts for 2027 (Thai Poosam, Maha Shivaratri, Ugadi, Tamil New Year, Holi + Chaitra Navratri in Hindi), 1080x1920, ~29 s, no voice:
// canvas scenes (festival-short.html) + original drums, bells and whooshes (festival-audio.py, no tanpura).
// Run from the site folder: node tools/video/make-festival-shorts.mjs <outDir> [thai-poosam-ta,maha-shivaratri-hi,...]
// Writes <outDir>/<key>/<key>.mp4 + title.txt, description.txt, tags.txt, pinned-comment.txt
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url)), SITE_DIR = join(HERE, '..', '..');
await import(pathToFileURL(join(SITE_DIR, 'js', 'astro.js')).href); await import(pathToFileURL(join(SITE_DIR, 'js', 'i18n.js')).href);
const C = await import(pathToFileURL(join(SITE_DIR, 'tools', 'calendar.mjs')).href);
const T = globalThis.I18N.TERMS;
const HF = await import(pathToFileURL(join(SITE_DIR, 'tools', 'hifest.mjs')).href);
const hiFest = () => HF.hiFestData(2027);
const YEAR = JSON.parse(readFileSync(join(SITE_DIR, 'social', 'year-2027.json'), 'utf8'));
const OUT = process.argv[2] || join(SITE_DIR, '..', 'festival-videos');
const FPS = 30, H = 3600e3;
const CITY = { ta: [13.0827, 80.2707, 'சென்னை நேரம்'], te: [17.385, 78.4867, 'హైదరాబాద్ సమయం'], hi: [28.6139, 77.209, 'दिल्ली का समय'] };
const FONT = { ta: "'Noto Sans Tamil'", te: "'Noto Sans Telugu'", hi: "'Noto Sans Devanagari'" };
const HANDLE = { ta: '@rasivani.official', te: '@rasivani.telugu', hi: '@RasiVani-hindi' };
const hm = (h) => { h = ((h % 24) + 24) % 24; const a = Math.floor(h), b = Math.round((h - a) * 60); return `${String(a).padStart(2, '0')}:${String(b).padStart(2, '0')}`; };
const at = (ms) => C.istParts(ms).hm;
const house = (p, m) => ((p - m + 12) % 12) + 1;
// Day facts from the engine for one city
function day(lang, iso) {
  const [lat, lon] = CITY[lang], s = C.sun(iso, lat, lon), rise = C.dayStart(iso) + s.rise * H, m = C.at(rise, lat, lon);
  return { rahu: `${hm(s.kalam.rahu[0])} – ${hm(s.kalam.rahu[1])}`, chandra: T[lang].rasi[(m.moonRasi + 5) % 12], moonRasi: m.moonRasi, star: T[lang].nak[m.nakshatra.index] };
}
function nishita(lang, iso) {
  const [lat, lon] = CITY[lang], a = C.sun(iso, lat, lon), b = C.sun(new Date(Date.parse(iso) + 864e5).toISOString().slice(0, 10), lat, lon);
  const set = a.set, rise = b.rise + 24, m = (rise - set) / 15; return `${hm(set + 7 * m)} – ${hm(set + 8 * m)}`;
}
// 2027 year: the four best rasis (overall score, then Saturn / Jupiter house after their mid-year moves)
const GAIN = {
  ta: { 2: 'பணம், குடும்பம்', 3: 'தைரியம், வெற்றி', 5: 'நல்ல முடிவுகள்', 6: 'போட்டியில் வெற்றி', 7: 'திருமண யோகம்', 9: 'அதிர்ஷ்டம்', 11: 'வருமானம் உயரும்' },
  te: { 2: 'ధనం, కుటుంబం', 3: 'ధైర్యం, విజయం', 5: 'మంచి నిర్ణయాలు', 6: 'పోటీలో విజయం', 7: 'వివాహ యోగం', 9: 'అదృష్టం', 11: 'ఆదాయం పెరుగుతుంది' }
};
const PL = { ta: { saturn: 'சனி', jupiter: 'குரு', ord: (n) => `${n}-ஆம் இடம்` }, te: { saturn: 'శని', jupiter: 'గురువు', ord: (n) => `${n}వ స్థానం` } };
function yearBest(lang) {
  const G = { saturn: [3, 6, 11], jupiter: [2, 5, 7, 9, 11] };
  return YEAR.rasi.map((x, r) => ({ r, x })).sort((a, b) => b.x.overall - a.x.overall).slice(0, 4).map(({ r, x }) => {
    const sat = x.saturn.find((s) => s.from >= '2027-06-01') || x.saturn[0], jup = x.jupiter.find((s) => s.from >= '2027-06-20') || x.jupiter[0];
    const pick = G.saturn.includes(sat.h) ? ['saturn', sat.h] : G.jupiter.includes(jup.h) ? ['jupiter', jup.h] : null;
    return { name: T[lang].rasi[r], score: x.overall, why: pick && GAIN[lang][pick[1]] ? `${PL[lang][pick[0]]} ${PL[lang].ord(pick[1])} · ${GAIN[lang][pick[1]]}` : '' };
  });
}

function spec(key) {
  const [fest, lang] = [key.slice(0, key.lastIndexOf('-')), key.slice(key.lastIndexOf('-') + 1)];
  const city = CITY[lang][2];
  if (fest === 'thai-poosam') {
    const d = day('ta', '2027-01-22');
    return { lang, art: 'vel', hues: [290, 345, 390], bpm: 124, fest, page: 'https://rasivani.com/festivals/ta/thai-poosam/', scenes: [
      { type: 'hook', dur: 2.4, title: 'தைப்பூசம் 2027', sub: 'முருகனுக்கு வேல் கிடைத்த நாள் எப்போது?' },
      { type: 'info', dur: 4.2, label: 'தைப்பூசம்', big: '22 ஜனவரி, வெள்ளி', lines: ['பூசம் நட்சத்திரம்: 22 ஜன 10:25 முதல் 23 ஜன 7:32 வரை', 'தை பௌர்ணமியும் அதே நாளில்'] },
      { type: 'todo', dur: 6.2, h: 'தைப்பூசம் அன்று செய்ய வேண்டியவை', items: ['காலை நீராடி கந்த சஷ்டி கவசம் படியுங்கள்', 'முருகனுக்குப் பால், பஞ்சாமிர்த அபிஷேகம்', 'பால் காவடி, அறுபடை வீடு தரிசனம்'] },
      { type: 'info', dur: 4.6, label: 'ஏன் தைப்பூசம்?', big: 'வேல் வழங்கிய நாள்', lines: ['சூரபத்மனை வெல்ல பார்வதி தேவி முருகனுக்கு வேல் தந்த நாள்', 'பூசம் நட்சத்திர அதிபதி குரு: ஞானம் தரும் நாள்'] },
      { type: 'care', dur: 4.4, h: 'தைப்பூசம் அன்று கவனம்!', rows: [['சந்திராஷ்டமம்', d.chandra], ['ராகு காலம் (அபிஷேகம் வேண்டாம்)', d.rahu, city]] },
      { type: 'end', dur: 3.5, comment: 'எந்த முருகன் கோயிலுக்குப் போகிறீர்கள்? கமெண்டில் சொல்லுங்கள்', free: 'இலவசம்:', tools: ['ஜாதகம்', 'திருமணப் பொருத்தம்', 'பஞ்சாங்கம்', 'தைப்பூசம் நேரம்'], note: 'நேரங்கள் சென்னை IST' },
      { type: 'loop', dur: 0.7, title: 'தைப்பூசம் 2027' }],
      title: 'தைப்பூசம் 2027 எப்போது? 22 ஜனவரி | பூசம் நட்சத்திர நேரம் @rasivani.official #thaipusam2027 #murugan',
      tags: ['thaipusam 2027', 'தைப்பூசம் 2027', 'thaipusam 2027 date', 'murugan', 'பழனி', 'rasivani'], hash: '#தைப்பூசம் #முருகன் #RasiVani',
      desc: `தைப்பூசம் 2027: 22 ஜனவரி, வெள்ளி. பூசம் நட்சத்திரம் 22 ஜனவரி காலை 10:25 முதல் 23 ஜனவரி காலை 7:32 வரை; தை பௌர்ணமியும் அதே நாள். சந்திராஷ்டமம்: ${d.chandra}. ராகு காலம் ${d.rahu} (சென்னை).\n\nமுழு விவரம், விரத முறை, காவடி: https://rasivani.com/festivals/ta/thai-poosam/\nஇலவச ஜாதகம், திருமணப் பொருத்தம்: https://rasivani.com/ta/\n\nஎந்த முருகன் கோயிலுக்குப் போகிறீர்கள்? கமெண்டில் சொல்லுங்கள்!\n#தைப்பூசம் #முருகன் #RasiVani`,
      pinned: 'தைப்பூசம் அன்று எந்த முருகன் கோயில்? கமெண்டில் சொல்லுங்கள்! நேரங்கள்: https://rasivani.com/festivals/ta/thai-poosam/' };
  }
  if (fest === 'maha-shivaratri') {
    const d = day(lang, '2027-03-06'), n = nishita(lang, '2027-03-06');
    const L = {
      ta: { hook: 'மகா சிவராத்திரி 2027', sub: 'இந்த ஒரு இரவு கண் விழித்தால் என்ன பலன்?', label: 'மகா சிவராத்திரி', big: '6 மார்ச், சனி இரவு', l1: 'சதுர்த்தசி: 6 மார்ச் 12:05 முதல் 7 மார்ச் 13:48 வரை', l2: `நிசித காலம் (நள்ளிரவு பூஜை): ${n}`, todo_h: 'சிவராத்திரி அன்று செய்ய வேண்டியவை', todo: ['பகல் முழுவதும் விரதம்', 'நான்கு கால பூஜை, வில்வ அர்ச்சனை', 'இரவு கண் விழித்து "ஓம் நமசிவாய"'], why_l: 'ஏன் சிவராத்திரி?', why_b: 'லிங்கோத்பவ இரவு', why1: 'அடிமுடி காண முடியாத ஜோதியாக சிவன் தோன்றிய இரவு', why2: 'மாசி தேய்பிறை சதுர்த்தசி', care_h: 'சிவராத்திரி அன்று கவனம்!', chandra: 'சந்திராஷ்டமம்', rahu: 'ராகு காலம்', comment: 'இந்த சிவராத்திரி எந்தக் கோயில்? கமெண்டில் சொல்லுங்கள்', free: 'இலவசம்:', tools: ['ஜாதகம்', 'திருமணப் பொருத்தம்', 'பஞ்சாங்கம்', 'சிவராத்திரி நேரம்'], note: 'நேரங்கள் சென்னை IST', page: 'https://rasivani.com/festivals/ta/maha-shivaratri/',
        title: 'மகா சிவராத்திரி 2027 எப்போது? 6 மார்ச் | நிசித கால பூஜை நேரம் @rasivani.official #mahashivaratri2027', tags: ['maha shivaratri 2027', 'மகா சிவராத்திரி 2027', 'shivaratri 2027 date', 'நான்கு கால பூஜை', 'om namah shivaya', 'rasivani'], hash: '#சிவராத்திரி #ஓம்நமசிவாய #RasiVani',
        desc: `மகா சிவராத்திரி 2027: 6 மார்ச், சனிக்கிழமை இரவு. தேய்பிறை சதுர்த்தசி 6 மார்ச் மதியம் 12:05 முதல் 7 மார்ச் மதியம் 1:48 வரை. நிசித காலம் (நள்ளிரவு பூஜை): ${n} (சென்னை). சந்திராஷ்டமம்: ${d.chandra}.\n\nநான்கு கால பூஜை, விரத முறை: {page}\nஇலவச ஜாதகம், திருமணப் பொருத்தம்: https://rasivani.com/ta/\n\nஇந்த சிவராத்திரி எந்தக் கோயிலுக்குப் போகிறீர்கள்? கமெண்டில் சொல்லுங்கள்!\n{hash}`, pinned: 'சிவராத்திரி இரவு கண் விழிப்பீர்களா? கமெண்டில் "ஓம் நமசிவாய" எழுதுங்கள்! நேரங்கள்: {page}' },
      te: { hook: 'మహా శివరాత్రి 2027', sub: 'ఈ ఒక్క రాత్రి జాగరణ చేస్తే ఏం ఫలం?', label: 'మహా శివరాత్రి', big: '6 మార్చి, శనివారం రాత్రి', l1: 'చతుర్దశి: 6 మార్చి 12:05 నుండి 7 మార్చి 13:48 వరకు', l2: `నిశీధ కాలం (అర్ధరాత్రి పూజ): ${n}`, todo_h: 'శివరాత్రి రోజు చేయాల్సినవి', todo: ['పగలంతా ఉపవాసం', 'నాలుగు జాముల పూజ, మారేడు దళాలతో అర్చన', 'రాత్రి జాగరణ, "ఓం నమః శివాయ" జపం'], why_l: 'శివరాత్రి ఎందుకు?', why_b: 'జ్యోతిర్లింగ ఆవిర్భావం', why1: 'ఆది అంతం లేని జ్యోతిగా శివుడు వెలసిన రాత్రి', why2: 'మాఘ బహుళ చతుర్దశి', care_h: 'శివరాత్రి రోజు జాగ్రత్త!', chandra: 'చంద్రాష్టమం', rahu: 'రాహు కాలం', comment: 'ఈ శివరాత్రి ఏ గుడికి వెళ్తున్నారు? కామెంట్‌లో చెప్పండి', free: 'ఉచితం:', tools: ['జాతకం', 'వివాహ పొంతన', 'పంచాంగం', 'శివరాత్రి సమయాలు'], note: 'సమయాలు హైదరాబాద్ IST', page: 'https://rasivani.com/festivals/te/maha-shivaratri/',
        title: 'మహా శివరాత్రి 2027 ఎప్పుడు? 6 మార్చి | నిశీధ కాలం సమయం @rasivani.telugu #mahashivaratri2027', tags: ['maha shivaratri 2027', 'మహా శివరాత్రి 2027', 'shivaratri 2027 date', 'శ్రీశైలం', 'om namah shivaya', 'rasivani'], hash: '#శివరాత్రి #ఓంనమఃశివాయ #RasiVani',
        desc: `మహా శివరాత్రి 2027: 6 మార్చి, శనివారం రాత్రి. బహుళ చతుర్దశి 6 మార్చి మధ్యాహ్నం 12:05 నుండి 7 మార్చి మధ్యాహ్నం 1:48 వరకు. నిశీధ కాలం (అర్ధరాత్రి పూజ): ${n} (హైదరాబాద్). చంద్రాష్టమం: ${d.chandra}.\n\nనాలుగు జాముల పూజ, ఉపవాస విధానం: {page}\nఉచిత జాతకం, వివాహ పొంతన: https://rasivani.com/te/\n\nఈ శివరాత్రి ఏ గుడికి వెళ్తున్నారు? కామెంట్‌లో చెప్పండి!\n{hash}`, pinned: 'శివరాత్రి జాగరణ చేస్తారా? కామెంట్‌లో "ఓం నమః శివాయ" రాయండి! సమయాలు: {page}' },
      hi: { hook: 'महाशिवरात्रि 2027', sub: 'इस एक रात जागरण का क्या फल है?', label: 'महाशिवरात्रि', big: '6 मार्च, शनिवार की रात', l1: 'चतुर्दशी: 6 मार्च 12:05 से 7 मार्च 13:48 तक', l2: `निशीथ काल (आधी रात की पूजा): ${n}`, todo_h: 'शिवरात्रि पर क्या करें', todo: ['दिन भर व्रत रखें', 'चार प्रहर की पूजा, बेलपत्र और जल', 'रात जागरण, "ॐ नमः शिवाय" जाप'], why_l: 'शिवरात्रि क्यों?', why_b: 'शिव-पार्वती विवाह की रात', why1: 'अनंत ज्योतिर्लिंग के रूप में शिव प्रकट हुए', why2: 'फाल्गुन कृष्ण चतुर्दशी', care_h: 'शिवरात्रि पर सावधान!', chandra: 'चंद्राष्टम', rahu: 'राहु काल', comment: 'इस शिवरात्रि किस मंदिर जाएँगे? कमेंट में बताएँ', free: 'मुफ़्त:', tools: ['कुंडली', 'कुंडली मिलान', 'पंचांग', '2027 राशिफल'], note: 'समय दिल्ली IST', page: 'https://rasivani.com/festivals/hi/maha-shivratri/',
        title: 'महाशिवरात्रि 2027 कब है? 6 मार्च | निशीथ काल पूजा मुहूर्त @RasiVani-hindi #mahashivratri2027', tags: ['mahashivratri 2027', 'महाशिवरात्रि 2027', 'shivratri 2027 date', 'निशीथ काल', 'om namah shivay', 'rasivani'], hash: '#महाशिवरात्रि #ॐनमःशिवाय #RasiVani',
        desc: `महाशिवरात्रि 2027: 6 मार्च, शनिवार की रात। फाल्गुन कृष्ण चतुर्दशी 6 मार्च दोपहर 12:05 से 7 मार्च दोपहर 1:48 तक। निशीथ काल पूजा: ${n} (दिल्ली)। चंद्राष्टम: ${d.chandra}।\n\nचार प्रहर पूजा समय, व्रत पारण, राशि अनुसार उपाय: {page}\nमुफ़्त कुंडली और मिलान: https://rasivani.com/hi/\n2027 राशिफल: https://rasivani.com/rasi-palan-2027/hi/\n\nइस शिवरात्रि किस मंदिर जाएँगे? कमेंट में बताएँ!\n{hash}`, pinned: 'शिवरात्रि पर जागरण करेंगे? कमेंट में "ॐ नमः शिवाय" लिखें! पूजा समय: {page}' }
    }[lang];
    return { lang, art: 'lingam', hues: [230, 265, 300], bpm: 92, fest, page: L.page, scenes: [
      { type: 'hook', dur: 2.4, title: L.hook, sub: L.sub },
      { type: 'info', dur: 4.6, label: L.label, big: L.big, lines: [L.l1, L.l2] },
      { type: 'todo', dur: 6.0, h: L.todo_h, items: L.todo },
      { type: 'info', dur: 4.4, label: L.why_l, big: L.why_b, lines: [L.why1, L.why2] },
      { type: 'care', dur: 4.4, h: L.care_h, rows: [[L.chandra, d.chandra], [L.rahu, d.rahu, city]] },
      { type: 'end', dur: 3.5, comment: L.comment, free: L.free, tools: L.tools, note: L.note },
      { type: 'loop', dur: 0.7, title: L.hook }], ...L };
  }
  if (fest === 'holi') {
    const d = day('hi', '2027-03-22'), h = hiFest().holi;
    return { lang, art: 'holika', hues: [315, 350, 25], bpm: 128, fest, page: 'https://rasivani.com/festivals/hi/holi/', scenes: [
      { type: 'hook', dur: 2.4, title: 'होली 2027', sub: 'होलिका दहन 21 को या 22 को? सही तारीख देखें' },
      { type: 'info', dur: 4.6, label: 'होलिका दहन', big: '22 मार्च, सोमवार शाम', lines: [`प्रदोष काल मुहूर्त: ${h.rows.dahan.split(', ')[1]}`, 'भद्रा 22 मार्च सुबह 5:19 पर खत्म'] },
      { type: 'info', dur: 4.0, label: 'रंगवाली होली', big: '23 मार्च, मंगलवार', lines: ['फाल्गुन पूर्णिमा: 21 मार्च शाम 6:23 से 22 मार्च शाम 4:15', 'अगले दिन चैत्र कृष्ण प्रतिपदा पर रंग'] },
      { type: 'todo', dur: 6.0, h: 'होलिका दहन पर क्या करें', items: ['कच्चा सूत लपेटकर 7 परिक्रमा', 'गेहूं की बालियां भूनकर प्रसाद', 'अगली सुबह होलिका की राख का तिलक'] },
      { type: 'care', dur: 4.0, h: 'होलिका दहन पर सावधान!', rows: [['भद्रा में दहन नहीं', 'सुबह 5:19 तक'], ['चंद्राष्टम', d.chandra]] },
      { type: 'end', dur: 3.5, comment: 'आपकी राशि का होली रंग कौन सा? कमेंट में बताएँ', free: 'मुफ़्त:', tools: ['कुंडली', 'कुंडली मिलान', 'पंचांग', 'होली मुहूर्त'], note: 'समय दिल्ली IST' },
      { type: 'loop', dur: 0.7, title: 'होली 2027' }],
      title: 'होली 2027 कब है? होलिका दहन 22 मार्च, रंगवाली होली 23 मार्च | मुहूर्त @RasiVani-hindi #holi2027',
      tags: ['holi 2027', 'होली 2027', 'holika dahan 2027', 'होलिका दहन मुहूर्त', 'holi kab hai', 'rasivani'], hash: '#होली2027 #होलिकादहन #RasiVani',
      desc: `होली 2027: होलिका दहन सोमवार 22 मार्च की शाम, रंगवाली होली (धुलेंडी) मंगलवार 23 मार्च को। फाल्गुन पूर्णिमा 21 मार्च शाम 6:23 से 22 मार्च शाम 4:15 तक। भद्रा 22 मार्च सुबह 5:19 पर खत्म, प्रदोष काल मुहूर्त ${h.rows.dahan.split(', ')[1]} (दिल्ली)। चंद्राष्टम: ${d.chandra}।\n\nराशि अनुसार होली का शुभ रंग, दहन की विधि: {page}\nमुफ़्त कुंडली और मिलान: https://rasivani.com/hi/\n2027 राशिफल: https://rasivani.com/rasi-palan-2027/hi/\n\nआपकी राशि का होली रंग कौन सा है? कमेंट में बताएँ!\n{hash}`,
      pinned: 'होलिका दहन 22 मार्च की शाम है, 21 की नहीं! आपकी राशि का शुभ रंग यहाँ देखें: {page}' };
  }
  if (fest === 'chaitra-navratri') {
    const n = hiFest()['chaitra-navratri'];
    return { lang, art: 'kalash', hues: [345, 10, 32], bpm: 100, fest, page: 'https://rasivani.com/festivals/hi/chaitra-navratri/', scenes: [
      { type: 'hook', dur: 2.4, title: 'चैत्र नवरात्रि 2027', sub: 'घटस्थापना का सही समय क्या है?' },
      { type: 'info', dur: 4.6, label: 'चैत्र नवरात्रि', big: '7 से 15 अप्रैल', lines: [`घटस्थापना मुहूर्त: ${n.rows.ghata.split(', ')[1]}`, 'प्रतिपदा: 7 अप्रैल सुबह 5:22 से 8 अप्रैल सुबह 4:30'] },
      { type: 'todo', dur: 6.0, h: 'घटस्थापना कैसे करें', items: ['मिट्टी के पात्र में जौ बोएं', 'जल भरा कलश, आम के पत्ते, नारियल', 'अखंड ज्योति जलाएं, सप्तशती पाठ'] },
      { type: 'info', dur: 4.4, label: 'खास दिन', big: '14 अष्टमी, 15 राम नवमी', lines: ['दुर्गा अष्टमी: बुधवार 14 अप्रैल, कन्या पूजन', `राम नवमी मध्याह्न पूजा: ${n.rows.madhya}`] },
      { type: 'care', dur: 4.0, h: 'घटस्थापना पर सावधान!', rows: [['राहु काल में स्थापना नहीं', n.rows.rahu.replace(/दोपहर /g, ''), CITY.hi[2]]] },
      { type: 'end', dur: 3.5, comment: 'आप नौ दिन का व्रत रखेंगे? कमेंट में बताएँ', free: 'मुफ़्त:', tools: ['कुंडली', 'कुंडली मिलान', 'पंचांग', 'नवरात्रि मुहूर्त'], note: 'समय दिल्ली IST' },
      { type: 'loop', dur: 0.7, title: 'चैत्र नवरात्रि 2027' }],
      title: 'चैत्र नवरात्रि 2027 कब से? 7 अप्रैल | घटस्थापना मुहूर्त, राम नवमी @RasiVani-hindi #navratri2027',
      tags: ['chaitra navratri 2027', 'चैत्र नवरात्रि 2027', 'ghatasthapana muhurat 2027', 'राम नवमी 2027', 'navratri kab hai', 'rasivani'], hash: '#चैत्रनवरात्रि #घटस्थापना #RasiVani',
      desc: `चैत्र नवरात्रि 2027: बुधवार 7 अप्रैल से गुरुवार 15 अप्रैल (राम नवमी) तक। प्रतिपदा 7 अप्रैल सुबह 5:22 से 8 अप्रैल सुबह 4:30 तक। घटस्थापना मुहूर्त ${n.rows.ghata.split(', ')[1]}, राहु काल ${n.rows.rahu} में स्थापना न करें (दिल्ली)। दुर्गा अष्टमी 14 अप्रैल, राम नवमी मध्याह्न पूजा ${n.rows.madhya}।\n\nनौ दिन, नौ देवियां और राशि अनुसार उपाय: {page}\nमुफ़्त कुंडली और मिलान: https://rasivani.com/hi/\n2027 राशिफल: https://rasivani.com/rasi-palan-2027/hi/\n\nआप नौ दिन का व्रत रखेंगे? कमेंट में बताएँ!\n{hash}`,
      pinned: 'घटस्थापना 7 अप्रैल सुबह, राहु काल से पहले! नौ दिनों की पूरी तालिका: {page}' };
  }
  // new years: Ugadi (te), Tamil Puthandu (ta)
  const best = yearBest(lang);
  if (fest === 'ugadi') {
    const d = day('te', '2027-04-07');
    return { lang, art: 'toran', hues: [160, 110, 48], bpm: 112, fest, page: 'https://rasivani.com/festivals/te/ugadi/', scenes: [
      { type: 'hook', dur: 2.4, title: 'ఉగాది 2027', sub: 'ప్లవంగ నామ సంవత్సరంలో ఈ 4 రాశులకు అదృష్టం!' },
      { type: 'info', dur: 4.2, label: 'ఉగాది', big: '7 ఏప్రిల్, బుధవారం', lines: ['చైత్ర శుద్ధ పాడ్యమి: 7 ఏప్రిల్ 5:22 నుండి 8 ఏప్రిల్ 4:30 వరకు', 'శ్రీ ప్లవంగ నామ సంవత్సరం ప్రారంభం'] },
      { type: 'rasis', dur: 6.6, h: '2027లో అదృష్ట రాశులు', items: best },
      { type: 'todo', dur: 5.4, h: 'ఉగాది రోజు చేయాల్సినవి', items: ['తలంటు స్నానం, కొత్త బట్టలు', 'ఆరు రుచుల ఉగాది పచ్చడి', 'పంచాంగ శ్రవణం'] },
      { type: 'care', dur: 3.2, h: 'ఉగాది రోజు జాగ్రత్త!', rows: [['రాహు కాలం (పూజ వద్దు)', d.rahu, city]] },
      { type: 'end', dur: 3.5, comment: 'మీ రాశి ఏది? కామెంట్‌లో చెప్పండి', free: 'ఉచితం:', tools: ['జాతకం', 'వివాహ పొంతన', 'పంచాంగం', '2027 రాశి ఫలాలు'], note: 'చంద్ర రాశి ఆధారిత సాధారణ ఫలం' },
      { type: 'loop', dur: 0.7, title: 'ఉగాది 2027' }],
      title: `ఉగాది 2027 రాశి ఫలాలు | అదృష్ట రాశులు ${best.map((b) => b.name).join(', ')} @rasivani.telugu #ugadi2027`,
      tags: ['ugadi 2027', 'ఉగాది 2027', 'ugadi rasi phalalu 2027', 'ప్లవంగ నామ సంవత్సరం', 'telugu horoscope', 'rasivani'], hash: '#ఉగాది2027 #రాశిఫలాలు #RasiVani',
      desc: `ఉగాది 2027: 7 ఏప్రిల్, బుధవారం. చైత్ర శుద్ధ పాడ్యమి 7 ఏప్రిల్ ఉదయం 5:22 నుండి 8 ఏప్రిల్ ఉదయం 4:30 వరకు. శ్రీ ప్లవంగ నామ సంవత్సరం ప్రారంభం. 2027లో అదృష్ట రాశులు: ${best.map((b) => b.name).join(', ')}. రాహు కాలం ${d.rahu} (హైదరాబాద్).\n\nమీ రాశికి పూర్తి 2027 ఫలాలు (ఉచితం): https://rasivani.com/rasi-palan-2027/te/\nఉగాది తేదీ, పాడ్యమి సమయం: https://rasivani.com/festivals/te/ugadi/\nఉచిత జాతకం: https://rasivani.com/te/\n\nమీ రాశి ఏది? కామెంట్‌లో చెప్పండి!\n#ఉగాది2027 #రాశిఫలాలు #RasiVani`,
      pinned: 'ఉగాది 2027 మీ రాశికి ఎన్ని నక్షత్రాలు? కామెంట్‌లో చెప్పండి! పూర్తి ఫలాలు: https://rasivani.com/rasi-palan-2027/te/' };
  }
  const d = day('ta', '2027-04-14');
  return { lang, art: 'toran', hues: [330, 15, 40], bpm: 112, fest, page: 'https://rasivani.com/festivals/ta/tamil-puthandu/', scenes: [
    { type: 'hook', dur: 2.4, title: 'தமிழ்ப் புத்தாண்டு 2027', sub: 'பிலவங்க ஆண்டில் இந்த 4 ராசிக்கு அதிர்ஷ்டம்!' },
    { type: 'info', dur: 4.2, label: 'சித்திரை 1', big: '14 ஏப்ரல், புதன்', lines: ['சூரியன் மேஷத்தில் நுழைவது: 14 ஏப்ரல் மதியம் 3:19', 'பிலவங்க ஆண்டு தொடக்கம்'] },
    { type: 'rasis', dur: 6.6, h: '2027 அதிர்ஷ்ட ராசிகள்', items: best },
    { type: 'todo', dur: 5.4, h: 'புத்தாண்டு அன்று செய்ய வேண்டியவை', items: ['அதிகாலை நீராடி, வாசலில் கோலம்', 'இனிப்பு, புளிப்பு, கசப்பு மாங்காய்ப் பச்சடி', 'பஞ்சாங்கம் படித்து பெரியோர் ஆசி'] },
    { type: 'care', dur: 3.2, h: 'புத்தாண்டு அன்று கவனம்!', rows: [['ராகு காலம் (பூஜை வேண்டாம்)', d.rahu, city]] },
    { type: 'end', dur: 3.5, comment: 'உங்கள் ராசி என்ன? கமெண்டில் சொல்லுங்கள்', free: 'இலவசம்:', tools: ['ஜாதகம்', 'திருமணப் பொருத்தம்', 'பஞ்சாங்கம்', '2027 ராசி பலன்'], note: 'சந்திர ராசி அடிப்படையிலான பொதுப் பலன்' },
    { type: 'loop', dur: 0.7, title: 'தமிழ்ப் புத்தாண்டு 2027' }],
    title: `புத்தாண்டு 2027 ராசி பலன் | அதிர்ஷ்டம்: ${best.map((b) => b.name).join(', ')} @rasivani.official #tamilnewyear2027`,
    tags: ['tamil new year 2027', 'தமிழ்ப் புத்தாண்டு 2027', 'tamil puthandu rasi palan 2027', 'பிலவங்க ஆண்டு', 'tamil horoscope', 'rasivani'], hash: '#தமிழ்ப்புத்தாண்டு #ராசிபலன் #RasiVani',
    desc: `தமிழ்ப் புத்தாண்டு 2027: 14 ஏப்ரல், புதன் (சித்திரை 1). சூரியன் மேஷ ராசிக்குள் 14 ஏப்ரல் மதியம் 3:19க்கு நுழைகிறார்; பிலவங்க ஆண்டு தொடக்கம். 2027 அதிர்ஷ்ட ராசிகள்: ${best.map((b) => b.name).join(', ')}. ராகு காலம் ${d.rahu} (சென்னை).\n\nஉங்கள் ராசிக்கு முழு 2027 பலன் (இலவசம்): https://rasivani.com/rasi-palan-2027/ta/\nபுத்தாண்டு தேதி, நல்ல நேரம்: https://rasivani.com/festivals/ta/tamil-puthandu/\nஇலவச ஜாதகம்: https://rasivani.com/ta/\n\nஉங்கள் ராசி என்ன? கமெண்டில் சொல்லுங்கள்!\n#தமிழ்ப்புத்தாண்டு #ராசிபலன் #RasiVani`,
    pinned: 'புத்தாண்டு 2027 உங்கள் ராசிக்கு எத்தனை நட்சத்திரம்? கமெண்டில் சொல்லுங்கள்! முழு பலன்: https://rasivani.com/rasi-palan-2027/ta/' };
}

const KEYS = (process.argv[3] || 'thai-poosam-ta,maha-shivaratri-ta,maha-shivaratri-te,maha-shivaratri-hi,ugadi-te,tamil-puthandu-ta').split(',');
const browser = await chromium.launch();
for (const key of KEYS) {
  const S = spec(key), dir = join(OUT, key); mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto(pathToFileURL(join(HERE, 'festival-short.html')).href);
  const dur = await page.evaluate((s) => window.setup(s), { font: FONT[S.lang], art: S.art, hues: S.hues, scenes: S.scenes });
  if (process.env.PREVIEW) { // one still per scene (middle) instead of a render: PREVIEW=1 node ... <outDir> <key>
    let t0 = 0; for (const [i, sc] of S.scenes.entries()) { const url = await page.evaluate((t) => window.draw(t), t0 + sc.dur * 0.7); writeFileSync(join(dir, `preview-${i}.jpg`), Buffer.from(url.split(',')[1], 'base64')); t0 += sc.dur; }
    await page.close(); console.log(key, 'preview', dur.toFixed(1)); continue;
  }
  const silent = join(dir, 'video-silent.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), silent]);
  for (let f = 0; f < Math.round(FPS * dur); f++) {
    const url = await page.evaluate((t) => window.draw(t), f / FPS);
    if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); await page.close();
  // sound cues from the scene list
  let t0 = 0; const cuts = [], bells = []; let care = -1;
  for (const sc of S.scenes) { cuts.push(+t0.toFixed(2)); if (sc.type === 'care') care = t0; if (sc.type === 'rasis') sc.items.forEach((_, j) => bells.push(+(t0 + j * 0.5 + 0.1).toFixed(2))); if (sc.type === 'todo') sc.items.forEach((_, j) => bells.push(+(t0 + 0.5 + j * 0.6).toFixed(2))); t0 += sc.dur; }
  const wav = join(dir, 'audio.wav');
  execFileSync('python3', [join(HERE, 'festival-audio.py'), wav, String(dur), String(S.bpm), cuts.join(','), String(care), bells.join(',')]);
  const mp4 = join(dir, `${key}-2027.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', mp4]);
  const fill = (s) => s.replace(/\{(\w+)\}/g, (_, k) => S[k] ?? '');
  let title = fill(S.title); while ([...title].length > 100 && / #\S+$/.test(title)) title = title.replace(/ #\S+$/, '');
  writeFileSync(join(dir, 'title.txt'), title + '\n'); writeFileSync(join(dir, 'description.txt'), fill(S.desc) + '\n');
  writeFileSync(join(dir, 'tags.txt'), S.tags.join(', ') + '\n'); writeFileSync(join(dir, 'pinned-comment.txt'), fill(S.pinned) + '\n');
  console.log(key, dur.toFixed(1), [...title].length, title);
}
await browser.close();
