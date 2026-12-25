// Makes the Pongal / Sankranti rasi palan Shorts (ta, te, hi), 1080x1920, 29 s, no voice:
// canvas slides (pongal-short.html) + original festive drums, bells and whooshes (festival-audio.py, no tanpura).
// Run from the site folder: node tools/video/make-pongal-shorts.mjs <outDir> ta,te,hi
// Writes <outDir>/<lang>/pongal-2027-<lang>.mp4 + title.txt, description.txt, tags.txt, pinned-comment.txt
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url)), SITE_DIR = join(HERE, '..', '..');
const { pongalSky, pongalData } = await import(pathToFileURL(join(SITE_DIR, 'tools', 'pongal.mjs')).href);
const T = globalThis.I18N.TERMS;
const OUT = process.argv[2] || join(SITE_DIR, '..', 'pongal-videos');
const LANGS = (process.argv[3] || 'ta,te,hi').split(',');
const YEAR = 2027, FPS = 30, DUR = 29;
const GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const house = (p, m) => ((p - m + 12) % 12) + 1;
const hm = (h) => { const a = Math.floor(h), b = Math.round((h - a) * 60); return `${String(a).padStart(2, '0')}:${String(b).padStart(2, '0')}`; };

const V = {
  ta: {
    font: "'Noto Sans Tamil'", hook1: 'பொங்கல் 2027', hook2: 'தை பிறந்தால் இந்த 4 ராசிக்கு வழி பிறக்கும்!', festname: 'தைப் பொங்கல்', date: '15 ஜனவரி, வெள்ளி',
    sank: 'சூரியன் மகரத்தில் நுழைவது: 14 ஜனவரி இரவு 9:00', lucky_h: 'தை மாத அதிர்ஷ்ட ராசிகள்', grid_h: '12 ராசிகளுக்கும் தை மாதம்', grid_sub: 'உங்கள் ராசி எது? ஸ்கிரீன்ஷாட் எடுங்கள்!',
    care_h: 'பொங்கல் அன்று கவனம்!', chandra_l: 'சந்திராஷ்டமம்', rahu_l: 'ராகு காலம் (பொங்கல் வைக்க வேண்டாம்)', city: 'சென்னை நேரம்',
    comment: 'உங்கள் ராசி என்ன? கமெண்டில் சொல்லுங்கள்', free: 'இலவசம்:', tools: ['ஜாதகம்', 'திருமணப் பொருத்தம்', 'பஞ்சாங்கம்', 'பொங்கல் ராசி பலன்'], note: 'சந்திர ராசி அடிப்படையிலான பொதுப் பலன்',
    planet: { sun: 'சூரியன்', saturn: 'சனி', jupiter: 'குரு', venus: 'சுக்கிரன்' }, ord: (n) => `${n}-ஆம் இடத்தில்`,
    gain: { 1: 'புதிய தொடக்கம்', 2: 'பணம், குடும்ப மகிழ்ச்சி', 3: 'தைரியம், வெற்றி', 4: 'வீடு, வாகன யோகம்', 5: 'நல்ல முடிவுகள்', 6: 'போட்டியில் வெற்றி', 7: 'திருமண யோகம்', 8: 'திடீர் லாபம்', 9: 'அதிர்ஷ்டம், ஆசி', 10: 'வேலையில் உயர்வு', 11: 'வருமானம் உயரும்', 12: 'சுப செலவு, பயணம்' },
    page: 'https://rasivani.com/pongal-rasi-palan-2027/ta/', handle: '@rasivani.official',
    title: 'பொங்கல் ராசி பலன் 2027 | அதிர்ஷ்டம்: {top} @rasivani.official #pongal2027 #tamilrasipalan',
    hash: '#பொங்கல்2027 #ராசிபலன் #RasiVani',
    tags: ['pongal rasi palan 2027', 'தை மாத ராசி பலன் 2027', 'பொங்கல் 2027', 'thai matha rasi palan', 'tamil horoscope', 'rasivani'],
    desc: 'பொங்கல் 2027 (15 ஜனவரி, வெள்ளி): தை மாதம் 12 ராசிகளுக்கும் எப்படி? அதிர்ஷ்ட ராசிகள்: {top}. பொங்கல் அன்று சந்திராஷ்டமம்: {chandra}. ராகு காலம் {rahu} (சென்னை).\n\nஉங்கள் ராசிக்கு முழு தை மாத பலன், சந்திராஷ்டம நாட்கள், பொங்கல் அன்று செய்ய வேண்டியது (இலவசம்):\n{page}\n\nபொங்கல் தேதி, தை பிறப்பு நேரம்: https://rasivani.com/festivals/ta/pongal/\nஇலவச ஜாதகம், திருமணப் பொருத்தம்: https://rasivani.com/ta/\n\nஉங்கள் ராசி என்ன? கமெண்டில் சொல்லுங்கள்!\n\nசந்திர ராசி அடிப்படையிலான பொதுவான கோசார பலன்.\n{hash}',
    pinned: 'பொங்கல் 2027 உங்கள் ராசிக்கு எத்தனை நட்சத்திரம்? கமெண்டில் சொல்லுங்கள்! முழு பலன்: {page}'
  },
  te: {
    font: "'Noto Sans Telugu'", hook1: 'సంక్రాంతి 2027', hook2: 'ఈ 4 రాశులకు సంక్రాంతి నుండి అదృష్టం!', festname: 'మకర సంక్రాంతి', date: '15 జనవరి, శుక్రవారం',
    sank: 'సూర్యుడు మకరంలోకి: 14 జనవరి రాత్రి 9:00', lucky_h: 'ఈ నెల అదృష్ట రాశులు', grid_h: '12 రాశులకు సంక్రాంతి నెల', grid_sub: 'మీ రాశి ఏది? స్క్రీన్‌షాట్ తీసుకోండి!',
    care_h: 'సంక్రాంతి రోజు జాగ్రత్త!', chandra_l: 'చంద్రాష్టమం', rahu_l: 'రాహు కాలం (పూజ వద్దు)', city: 'హైదరాబాద్ సమయం',
    comment: 'మీ రాశి ఏది? కామెంట్‌లో చెప్పండి', free: 'ఉచితం:', tools: ['జాతకం', 'వివాహ పొంతన', 'పంచాంగం', 'సంక్రాంతి రాశి ఫలాలు'], note: 'చంద్ర రాశి ఆధారిత సాధారణ ఫలం',
    planet: { sun: 'సూర్యుడు', saturn: 'శని', jupiter: 'గురువు', venus: 'శుక్రుడు' }, ord: (n) => `${n}వ స్థానంలో`,
    gain: { 1: 'కొత్త ఆరంభం', 2: 'ధనం, కుటుంబ సంతోషం', 3: 'ధైర్యం, విజయం', 4: 'ఇల్లు, వాహన యోగం', 5: 'మంచి నిర్ణయాలు', 6: 'పోటీలో విజయం', 7: 'వివాహ యోగం', 8: 'అనుకోని లాభం', 9: 'అదృష్టం, ఆశీస్సులు', 10: 'ఉద్యోగంలో ఉన్నతి', 11: 'ఆదాయం పెరుగుతుంది', 12: 'శుభ ఖర్చు, ప్రయాణం' },
    page: 'https://rasivani.com/sankranti-rasi-phalalu-2027/te/', handle: '@rasivani.telugu',
    title: 'సంక్రాంతి రాశి ఫలాలు 2027 | అదృష్ట రాశులు {top} @rasivani.telugu #sankranti2027 #telugurasiphalalu',
    hash: '#సంక్రాంతి2027 #రాశిఫలాలు #RasiVani',
    tags: ['sankranti rasi phalalu 2027', 'సంక్రాంతి రాశి ఫలాలు 2027', 'మకర సంక్రాంతి 2027', 'makara sankranti 2027', 'telugu horoscope', 'rasivani'],
    desc: 'మకర సంక్రాంతి 2027 (15 జనవరి, శుక్రవారం): 12 రాశులకు ఈ నెల ఎలా ఉంటుంది? అదృష్ట రాశులు: {top}. పండుగ రోజు చంద్రాష్టమం: {chandra}. రాహు కాలం {rahu} (హైదరాబాద్).\n\nమీ రాశికి పూర్తి ఫలాలు, చంద్రాష్టమ రోజులు, పండుగ రోజు చేయాల్సినవి (ఉచితం):\n{page}\n\nసంక్రాంతి తేదీ, మకర సంక్రమణ సమయం: https://rasivani.com/festivals/te/sankranti/\nఉచిత జాతకం, వివాహ పొంతన: https://rasivani.com/te/\n\nమీ రాశి ఏది? కామెంట్‌లో చెప్పండి!\n\nచంద్ర రాశి ఆధారిత సాధారణ గోచార ఫలం.\n{hash}',
    pinned: 'సంక్రాంతి 2027 మీ రాశికి ఎన్ని నక్షత్రాలు? కామెంట్‌లో చెప్పండి! పూర్తి ఫలాలు: {page}'
  },
  hi: {
    font: "'Noto Sans Devanagari'", hook1: 'मकर संक्रांति 2027', hook2: 'इन 4 राशियों की किस्मत बदलेगी!', festname: 'मकर संक्रांति', date: '15 जनवरी, शुक्रवार',
    sank: 'सूर्य मकर में: 14 जनवरी रात 9:00 बजे', lucky_h: 'इस महीने की भाग्यशाली राशियाँ', grid_h: 'सभी 12 राशियों का संक्रांति महीना', grid_sub: 'आपकी राशि कौन सी? स्क्रीनशॉट लें!',
    care_h: 'संक्रांति के दिन सावधान!', chandra_l: 'चंद्राष्टम', rahu_l: 'राहु काल (पूजा-दान न करें)', city: 'दिल्ली का समय',
    comment: 'आपकी राशि क्या है? कमेंट में बताएँ', free: 'मुफ़्त:', tools: ['कुंडली', 'कुंडली मिलान', 'पंचांग', 'संक्रांति राशिफल'], note: 'चंद्र राशि पर आधारित सामान्य फल',
    planet: { sun: 'सूर्य', saturn: 'शनि', jupiter: 'गुरु', venus: 'शुक्र' }, ord: (n) => `${n}वें भाव में`,
    gain: { 1: 'नई शुरुआत', 2: 'धन, परिवार में ख़ुशी', 3: 'हिम्मत और जीत', 4: 'घर, वाहन योग', 5: 'सही फ़ैसले', 6: 'मुक़ाबले में जीत', 7: 'विवाह योग', 8: 'अचानक लाभ', 9: 'भाग्य और आशीर्वाद', 10: 'नौकरी में तरक़्क़ी', 11: 'आमदनी बढ़ेगी', 12: 'शुभ खर्च, यात्रा' },
    page: 'https://rasivani.com/makar-sankranti-rashifal-2027/hi/', handle: '@RasiVani-hindi',
    title: 'मकर संक्रांति राशिफल 2027 | भाग्यशाली राशियाँ {top} @RasiVani-hindi #makarsankranti2027 #rashifal',
    hash: '#मकरसंक्रांति2027 #राशिफल #RasiVani',
    tags: ['makar sankranti rashifal 2027', 'मकर संक्रांति राशिफल 2027', 'मकर संक्रांति 2027', 'sankranti 2027 date', 'hindi rashifal', 'rasivani'],
    desc: 'मकर संक्रांति 2027 (15 जनवरी, शुक्रवार): सभी 12 राशियों के लिए यह महीना कैसा? भाग्यशाली राशियाँ: {top}। संक्रांति के दिन चंद्राष्टम: {chandra}। राहु काल {rahu} (दिल्ली)।\n\nअपनी राशि का पूरा फल, चंद्राष्टम के दिन, संक्रांति पर क्या करें (मुफ़्त):\n{page}\n\nमुफ़्त कुंडली और कुंडली मिलान: https://rasivani.com/hi/\n\nआपकी राशि क्या है? कमेंट में बताएँ!\n\nचंद्र राशि पर आधारित सामान्य गोचर फल।\n{hash}',
    pinned: 'मकर संक्रांति 2027 पर आपकी राशि को कितने स्टार मिले? कमेंट में बताएँ! पूरा फल: {page}'
  }
};

function slidesFor(lang) {
  const L = V[lang], sky = pongalSky(YEAR, lang), d = pongalData(YEAR)[lang];
  const jup = sky.spans.jupiter[sky.spans.jupiter.length - 1].rasi, sat = sky.spans.saturn[0].rasi;
  const GOOD = { sun: [3, 6, 10, 11], saturn: [3, 6, 11], jupiter: [2, 5, 7, 9, 11] };
  const rows = d.rasi.map((x, r) => ({ r, name: T[lang].rasi[r], score: x.score, sh: x.sh, moonBad: x.moonBad }));
  const best = [...rows].sort((a, b) => b.score - a.score || [11, 10, 6, 3].indexOf(b.sh) - [11, 10, 6, 3].indexOf(a.sh)).slice(0, 4).map((x) => {
    const pick = [['sun', 9], ['saturn', sat], ['jupiter', jup]].find(([k, p]) => GOOD[k].includes(house(p, x.r))) || ['sun', 9];
    const h = house(pick[1], x.r);
    return { ...x, why1: `${L.planet[pick[0]]} ${L.ord(h)}`, why2: L.gain[h] };
  });
  const k = sky.kalam.rahu;
  return { font: L.font, txt: L, glyph: GLYPH, best, all: rows, chandra: rows.filter((x) => x.moonBad).map((x) => x.name).join(', '), rahu: `${hm(k[0])} – ${hm(k[1])}` };
}

const browser = await chromium.launch();
for (const lang of LANGS) {
  const S = slidesFor(lang), L = V[lang];
  const dir = join(OUT, lang); mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto(pathToFileURL(join(HERE, 'pongal-short.html')).href);
  await page.evaluate((s) => window.setup(s), { ...S, txt: { ...S.txt, planet: undefined, ord: undefined, gain: undefined } });
  const silent = join(dir, 'video-silent.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), silent]);
  for (let f = 0; f < FPS * DUR; f++) {
    const url = await page.evaluate((t) => window.draw(t), f / FPS);
    if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); await page.close();
  const wav = join(dir, 'audio.wav');
  execFileSync('python3', [join(HERE, 'festival-audio.py'), wav, String(DUR)]);
  const mp4 = join(dir, `pongal-${YEAR}-${lang}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', mp4]);
  const top = S.best.map((x) => x.name).join(', ');
  const o = { top, chandra: S.chandra, rahu: S.rahu, page: L.page, hash: L.hash };
  const fill = (s) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
  let title = fill(L.title); while ([...title].length > 100 && / #\S+$/.test(title)) title = title.replace(/ #\S+$/, '');
  writeFileSync(join(dir, 'title.txt'), title + '\n');
  writeFileSync(join(dir, 'description.txt'), fill(L.desc) + '\n');
  writeFileSync(join(dir, 'tags.txt'), L.tags.join(', ') + '\n');
  writeFileSync(join(dir, 'pinned-comment.txt'), fill(L.pinned) + '\n');
  console.log(lang, mp4, title.length, title);
}
await browser.close();
