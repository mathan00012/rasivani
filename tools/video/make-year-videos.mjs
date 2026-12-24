// Makes the 2027 rasi palan Shorts (12 per language) and one long video per language, with no voiceover:
// text slides drawn on canvas + slow zoom + soft original music (music.py). Needs Node, Playwright, ffmpeg, Python + numpy.
// Music: Maddy's rule is YouTube Audio Library tracks, not music.py, so set MUSIC_LONG / MUSIC_SHORT to a bed made by audiolib-bed.sh.
// Run from the site folder: python tools/video/music.py tools/video/music-short.wav 36 && python tools/video/music.py tools/video/music-long.wav 720
//                          node tools/video/make-year-videos.mjs <outDir> ta,te,hi,en [shorts|long]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url));
const SITE_DIR = join(HERE, '..', '..');
const { yearData, yearSky } = await import(pathToFileURL(join(SITE_DIR, 'tools', 'year.mjs')).href);
await import(pathToFileURL(join(SITE_DIR, 'js', 'i18n.js')).href);
const T = globalThis.I18N.TERMS;
const OUT = process.argv[2] || join(SITE_DIR, '..', 'year-videos');
const LANGS = (process.argv[3] || 'ta,te').split(',');
const ONLY = process.argv[4] || ''; // 'shorts' | 'long' | ''
const YEAR = 2027;
const SLUG = ['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrischika', 'dhanu', 'makara', 'kumbha', 'meena'];

const V = {
  ta: {
    font: "'Noto Sans Tamil', 'Nirmala UI'", sub: '2027 உங்களுக்கு எப்படி இருக்கும்?', overall: 'மொத்த மதிப்பீடு', sat: 'சனி பெயர்ச்சி 2027', jup: 'குரு பெயர்ச்சி 2027',
    months: '2027 மாதங்கள்', best: 'சிறந்த மாதங்கள்', careful: 'கவனம் தேவை', glance: 'ஒரே பார்வையில் 2027',
    cta: 'முழு 2027 ராசி பலன் இலவசம்', cta_sub: 'மாதவாரி பலன், பரிகாரம், ஏழரைச் சனி', comment: 'உங்கள் ராசியை கமெண்டில் சொல்லுங்கள்',
    note: 'சந்திர ராசி அடிப்படையிலான பொதுப் பலன் (பாரம்பரிய நம்பிக்கை)',
    long_title: '2027 ராசி பலன்', long_sub: '12 ராசிகளுக்கும் முழு ஆண்டு பலன்', events: '2027 முக்கிய கிரகப் பெயர்ச்சிகள்', next: 'அடுத்தது',
    tags: ['2027 ராசி பலன்', 'புத்தாண்டு ராசி பலன் 2027', 'சனி பெயர்ச்சி 2027', 'குரு பெயர்ச்சி 2027', 'rasi palan 2027', 'ராசி பலன்', 'RasiVani'],
    short_title: (n, sat) => `${n} ராசி பலன் 2027 | ${sat} பலன் #shorts`, full: 'முழு பலன் (இலவசம்)', hub_full: 'உங்கள் ராசிக்கு முழு பலன் (இலவசம்)', hash: 'ராசிபலன்',
    long_name: '2027 ராசி பலன்: 12 ராசிகளுக்கும் சனி பெயர்ச்சி, குரு பெயர்ச்சி பலன் | மாதவாரி பலன்'
  },
  te: {
    font: "'Noto Sans Telugu', 'Nirmala UI'", sub: '2027 మీకు ఎలా ఉంటుంది?', overall: 'మొత్తం రేటింగ్', sat: 'శని గోచారం 2027', jup: 'గురు గోచారం 2027',
    months: '2027 నెలలు', best: 'మంచి నెలలు', careful: 'జాగ్రత్త నెలలు', glance: 'ఒక్క చూపులో 2027',
    cta: 'పూర్తి 2027 రాశి ఫలాలు ఉచితం', cta_sub: 'నెలవారీ ఫలాలు, పరిహారాలు, ఏలినాటి శని', comment: 'మీ రాశిని కామెంట్‌లో చెప్పండి',
    note: 'చంద్ర రాశి ఆధారిత సాధారణ ఫలం (సంప్రదాయ నమ్మకం)',
    long_title: '2027 రాశి ఫలాలు', long_sub: '12 రాశులకూ పూర్తి వార్షిక ఫలాలు', events: '2027 ముఖ్య గ్రహ గోచారాలు', next: 'తరువాత',
    tags: ['2027 రాశి ఫలాలు', 'rasi phalalu 2027', 'శని గోచారం 2027', 'గురు గోచారం 2027', 'ఉగాది రాశి ఫలాలు', 'రాశి ఫలాలు', 'RasiVani'],
    short_title: (n, sat) => `${n} రాశి ఫలాలు 2027 | ${sat} ఫలం #shorts`, full: 'పూర్తి ఫలాలు (ఉచితం)', hub_full: 'మీ రాశికి పూర్తి ఫలాలు (ఉచితం)', hash: 'రాశిఫలాలు',
    long_name: '2027 రాశి ఫలాలు: 12 రాశులకు శని, గురు గోచార ఫలం | నెలవారీ ఫలాలు'
  },
  hi: {
    font: "'Noto Sans Devanagari', 'Nirmala UI'", sub: '2027 आपके लिए कैसा रहेगा?', overall: 'कुल रेटिंग', sat: 'शनि गोचर 2027', jup: 'गुरु गोचर 2027',
    months: '2027 के महीने', best: 'शुभ महीने', careful: 'सावधानी वाले महीने', glance: 'एक नज़र में 2027',
    cta: 'पूरा 2027 राशिफल मुफ़्त', cta_sub: 'मासिक फल, उपाय, साढ़ेसाती', comment: 'अपनी राशि कमेंट में बताएं',
    note: 'चंद्र राशि पर आधारित सामान्य फल (पारंपरिक मान्यता)',
    long_title: 'राशिफल 2027', long_sub: 'सभी 12 राशियों का वार्षिक राशिफल', events: '2027 के मुख्य ग्रह गोचर', next: 'आगे',
    tags: ['राशिफल 2027', 'varshik rashifal 2027', 'शनि गोचर 2027', 'गुरु गोचर 2027', 'साढ़ेसाती 2027', 'RasiVani'],
    short_title: (n, sat) => `${n} राशिफल 2027 | ${sat} फल #shorts`, full: 'पूरा राशिफल (मुफ़्त)', hub_full: 'अपनी राशि का पूरा फल (मुफ़्त)', hash: 'राशिफल',
    long_name: 'राशिफल 2027: सभी 12 राशियों का वार्षिक राशिफल | शनि, गुरु गोचर और मासिक फल'
  },
  en: {
    font: "'Noto Sans', 'Inter'", sub: 'How will 2027 be for you?', overall: 'Overall rating', sat: 'Saturn transit 2027', jup: 'Jupiter transit 2027',
    months: '2027 months', best: 'Best months', careful: 'Careful months', glance: '2027 at a glance',
    cta: 'Full 2027 horoscope, free', cta_sub: 'Month by month, remedies, Sade Sati', comment: 'Tell us your rasi in the comments',
    note: 'General reading by Moon sign (rasi), a traditional belief',
    long_title: 'Rasi Palan 2027', long_sub: 'Yearly horoscope for all 12 Moon signs', events: 'Big planet changes of 2027', next: 'Next',
    tags: ['2027 horoscope', 'yearly horoscope 2027', 'rasi palan 2027 english', 'saturn transit 2027', 'jupiter transit 2027', 'vedic astrology', 'RasiVani'],
    short_title: (n, sat) => `${n} Horoscope 2027 | ${sat} #shorts`, full: 'Full reading (free)', hub_full: 'Full 2027 reading for your rasi (free)', hash: 'Horoscope2027',
    long_name: '2027 Horoscope for All 12 Moon Signs | Saturn & Jupiter Transit, Month by Month (Vedic)'
  }
};

const first = (s) => { const m = String(s).match(/^.*?[.।](\s|$)/); return (m ? m[0] : s).trim(); };
const fmt = (lang, d, o) => new Intl.DateTimeFormat(`${lang}-IN`, { timeZone: 'UTC', ...o }).format(new Date(d + 'T00:00:00Z'));
const short = (lang, d) => fmt(lang, d, { day: 'numeric', month: 'short' });
const monthName = (lang, m) => fmt(lang, `${YEAR}-${String(m).padStart(2, '0')}-01`, { month: 'long' });
const noParen = (s) => s.replace(/\s*\(.*?\)\s*/g, '').trim();

async function texts(lang) { return (await import(pathToFileURL(join(SITE_DIR, 'content', 'year', `${lang}.mjs`)).href)).default; }

function rasiSlides(lang, U, d, r, cta) {
  const v = V[lang], t = T[lang], x = d.rasi[r], name = t.rasi[r];
  const big = (segs) => segs.filter((s) => (Date.parse(s.to) - Date.parse(s.from)) > 20 * 864e5);
  const statusOf = (h) => (h === 12 ? 'sade1' : h === 1 ? 'sade2' : h === 2 ? 'sade3' : h === 4 ? 'ardha' : h === 7 ? 'kantaka' : h === 8 ? 'ashtama' : [3, 6, 11].includes(h) ? 'good' : 'plain');
  const S = big(x.saturn), J = big(x.jupiter);
  const satStatus = [...new Set(S.map((s) => noParen(U.status[statusOf(s.h)])))].join(' → ');
  const satDates = S.map((s) => `${short(lang, s.from)} – ${short(lang, s.to)}: ${U.ord[s.h - 1]}`).join('\n');
  const mainSat = S.slice().sort((a, b) => (Date.parse(b.to) - Date.parse(b.from)) - (Date.parse(a.to) - Date.parse(a.from)))[0];
  const goodJ = J.filter((s) => [2, 5, 7, 9, 11].includes(s.h));
  const pickJ = (goodJ.length ? goodJ : J).slice().sort((a, b) => (Date.parse(b.to) - Date.parse(b.from)) - (Date.parse(a.to) - Date.parse(a.from)))[0];
  const ranked = x.months.map((v2, i) => ({ m: i + 1, v: v2 }));
  const best = ranked.slice().sort((a, b) => b.v - a.v || a.m - b.m).slice(0, 3).sort((a, b) => a.m - b.m);
  const worst = ranked.slice().sort((a, b) => a.v - b.v || a.m - b.m).slice(0, 2).sort((a, b) => a.m - b.m);
  const slides = [
    { kind: 'hook', rasi: r, kicker: `${YEAR}`, title: `${name}`, sub: v.sub, stars: x.overall, note: U.summary[Math.max(0, Math.min(3, x.overall - 2))] },
    { kind: 'planet', rasi: r, kicker: name, title: v.sat, status: satStatus, dates: satDates, body: first(U.saturn[mainSat.h - 1]) },
    { kind: 'planet', rasi: r, kicker: name, title: v.jup, status: fill2(U.in_house, { planet: '', sign: t.rasi[(r + pickJ.h - 1) % 12], n: U.ord[pickJ.h - 1] }), dates: `${short(lang, pickJ.from)} – ${short(lang, pickJ.to)}`, body: first(U.jupiter[pickJ.h - 1]) },
    { kind: 'list', rasi: r, kicker: name, title: v.months, groups: [{ h: v.best, items: best.map((b) => `${monthName(lang, b.m)}  ${'★'.repeat(b.v)}`) }, { h: v.careful, color: '#ff9d8a', items: worst.map((b) => `${monthName(lang, b.m)}  ${'★'.repeat(b.v)}`) }] },
    { kind: 'meters', rasi: r, kicker: name, title: v.glance, items: Object.keys(U.area).map((k) => [U.area[k], x.area[k]]) }
  ];
  if (cta) slides.push({ kind: 'cta', rasi: r, kicker: name, title: v.cta, sub: v.cta_sub, note: v.comment });
  return slides;
}
function fill2(s, o) { return s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? '')).replace(/\s+,/g, ',').trim(); }

function ff(args) { execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' }); }
function clip(png, out, secs, w, h) {
  const fps = 30, n = Math.round(secs * fps);
  // slow push-in on a 1.1x upscale, fade in and out
  ff(['-loop', '1', '-t', String(secs), '-i', png, '-vf',
    `scale=${Math.round(w * 1.1)}:${Math.round(h * 1.1)},zoompan=z='1+0.05*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${w}x${h}:fps=${fps},fade=t=in:st=0:d=0.35,fade=t=out:st=${(secs - 0.35).toFixed(2)}:d=0.35,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-r', String(fps), out]);
}
function join_(clips, music, out, dir) {
  const list = join(dir, 'list.txt'); writeFileSync(list, clips.map((c) => `file '${c}'`).join('\n'));
  const tmp = join(dir, 'video.mp4'); ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', tmp]);
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp]).toString().trim());
  ff(['-i', tmp, '-stream_loop', '-1', '-i', music, '-t', dur.toFixed(2), '-filter_complex', `[1:a]volume=0.9,afade=t=out:st=${(dur - 2.5).toFixed(2)}:d=2.5[a]`, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
  return dur;
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(join(HERE, 'year-slides.html')).href);
async function render(spec, file) {
  const url = await page.evaluate((s) => window.draw(s), spec);
  writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
}

const d = yearData(YEAR);
for (const lang of LANGS) {
  const U = await texts(lang), v = V[lang], t = T[lang];
  const base = join(OUT, lang); mkdirSync(base, { recursive: true });
  // ---------- Shorts
  if (ONLY !== 'long') for (let r = 0; r < (Number(process.env.LIMIT) || 12); r++) {
    const dir = join(base, 'shorts', `${String(r + 1).padStart(2, '0')}-${SLUG[r]}`); mkdirSync(join(dir, 'work'), { recursive: true });
    const slides = rasiSlides(lang, U, d, r, true);
    const clips = [];
    for (let i = 0; i < slides.length; i++) {
      const png = join(dir, 'work', `s${i}.png`); await render({ ...slides[i], w: 1080, h: 1920, font: v.font }, png);
      const mp4 = join(dir, 'work', `s${i}.mp4`); clip(png, mp4, i === 0 ? 4 : 5, 1080, 1920); clips.push(mp4);
    }
    join_(clips, process.env.MUSIC_SHORT || join(HERE, 'music-short.wav'), join(dir, `${SLUG[r]}-2027-${lang}.mp4`), join(dir, 'work'));
    const name = t.rasi[r];
    writeFileSync(join(dir, 'title.txt'), v.short_title(name, v.sat.replace(' 2027', '')));
    writeFileSync(join(dir, 'description.txt'), `${fill2(U.lede, { rasi: name })}\n\n${v.full}: https://rasivani.com/rasi-palan-2027/${lang}/${SLUG[r]}/\n\n${U.science}\n\n#${noParen(name).replace(/\s/g, '')} #2027 #${v.hash} #shorts`);
    writeFileSync(join(dir, 'tags.txt'), [...v.tags, `${name} 2027`].join(', '));
    console.log(lang, 'short', SLUG[r]);
  }
  // ---------- long video
  if (ONLY !== 'shorts') {
    const dir = join(base, 'long'); mkdirSync(join(dir, 'work'), { recursive: true });
    const ev = yearSky(YEAR).events.filter((e) => e.planet !== 'mars' && e.kind === 'ingress').map((e) => fill2(U.event.ingress, { planet: t.planet[e.planet], sign: t.rasi[e.rasi], date: short(lang, e.date) }));
    const intro = [
      { kind: 'hook', rasi: null, kicker: 'RasiVani', title: v.long_title, sub: v.long_sub, note: v.note },
      { kind: 'list', rasi: null, kicker: `${YEAR}`, title: v.events, groups: [{ h: '', items: ev }] }
    ];
    const chapters = []; const specs = [];
    let tsec = 0;
    const push = (s, secs) => { specs.push([s, secs]); tsec += secs; };
    intro.forEach((s, i) => push(s, i === 0 ? 6 : 12));
    for (let r = 0; r < 12; r++) { chapters.push([specs.length, t.rasi[r]]); rasiSlides(lang, U, d, r, false).forEach((s, i) => push(s, i === 0 ? 6 : i === 4 ? 8 : 9.5)); }
    push({ kind: 'cta', rasi: null, kicker: 'RasiVani', title: v.cta, sub: v.cta_sub, note: v.comment }, 8);
    const clips = [];
    for (let i = 0; i < specs.length; i++) {
      const png = join(dir, 'work', `s${String(i).padStart(2, '0')}.png`); await render({ ...specs[i][0], w: 1920, h: 1080, font: v.font }, png);
      const mp4 = png.replace(/\.png$/, '.mp4'); clip(png, mp4, specs[i][1], 1920, 1080); clips.push(mp4);
    }
    // chapter times from the real clip lengths (zoompan output runs shorter than the planned seconds)
    const lens = clips.map((c) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', c]).toString().trim()));
    for (const ch of chapters) ch[0] = lens.slice(0, ch[0]).reduce((a, b) => a + b, 0);
    const dur = join_(clips, process.env.MUSIC_LONG || join(HERE, 'music-long.wav'), join(dir, `rasi-palan-2027-${lang}-all-12.mp4`), join(dir, 'work'));
    const ts = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    writeFileSync(join(dir, 'title.txt'), v.long_name);
    writeFileSync(join(dir, 'description.txt'), `${U.hub_lede}\n\n0:00 ${v.long_title}\n${chapters.map(([s, n]) => `${ts(s)} ${n}`).join('\n')}\n\n${v.hub_full}: https://rasivani.com/rasi-palan-2027/${lang}/\n\n${U.sani_note}\n${U.science}`);
    writeFileSync(join(dir, 'tags.txt'), v.tags.join(', '));
    console.log(lang, 'long', Math.round(dur), 's');
  }
}
await browser.close();
