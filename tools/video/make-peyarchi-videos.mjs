// Makes the Sani peyarchi + Guru peyarchi 2027 videos, no voiceover (text slides + slow zoom + music), same look as make-year-videos.mjs:
//   <out>/<lang>/<sani|guru>/long/   one 16:9 video for all 12 rasis (chapters in the description)
//   <out>/<lang>/<sani|guru>/shorts/NN-<rasi>/   one 9:16 Short per rasi (about 27 s)
// Each folder gets title.txt, description.txt, tags.txt. Words and dates come from the peyarchi pages (tools/peyarchi.mjs).
// Music: YouTube Audio Library only (Maddy's rule). MUSIC_LONG = bed from audiolib-bed.sh, MUSIC_SANI / MUSIC_GURU = track for the Shorts.
// Run from the site folder: node tools/video/make-peyarchi-videos.mjs <outDir> ta,te,hi [sani,guru] [shorts|long]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url));
const SITE_DIR = join(HERE, '..', '..');
await import(pathToFileURL(join(SITE_DIR, 'js', 'i18n.js')).href);
const { YEAR_TXT, RASI_SLUG } = await import(pathToFileURL(join(SITE_DIR, 'tools', 'year.mjs')).href);
const { PEYARCHI, peyarchiDates, vars, rasiInfo, keyDateLines } = await import(pathToFileURL(join(SITE_DIR, 'tools', 'peyarchi.mjs')).href);
const AREA_TXT = (await import(pathToFileURL(join(SITE_DIR, 'content', 'peyarchi', 'areas.mjs')).href)).default;
const T = globalThis.I18N.TERMS;
const OUT = process.argv[2] || join(SITE_DIR, '..', 'peyarchi-videos');
const LANGS = (process.argv[3] || 'ta').split(',');
const KEYS = (process.argv[4] || 'sani,guru').split(',');
const ONLY = process.argv[5] || '';

const P = {};
for (const l of LANGS) P[l] = (await import(pathToFileURL(join(SITE_DIR, 'content', 'peyarchi', `${l}.mjs`)).href)).default;

// video-only words
const V = {
  ta: {
    font: "'Noto Sans Tamil', 'Nirmala UI'", move: 'உங்கள் {hb} இடம் → {ha} இடம்', hook_q: '{rasi} ராசிக்கு எப்படி?',
    cta: 'உங்கள் ராசிக்கு முழு பலன் இலவசம்', cta_sub: 'நட்சத்திர வாரியான பலன், பரிகாரம், முக்கிய தேதிகள்', comment: 'உங்கள் ராசியை கமெண்டில் சொல்லுங்கள்',
    note: 'சந்திர ராசி அடிப்படையிலான பொதுப் பலன் (பாரம்பரிய நம்பிக்கை)', all12: '12 ராசிகளுக்கும் பலன்',
    short_title: (o) => `${o.rasi} ராசி ${o.name} 2027 பலன் | ${o.verdict} #shorts`,
    long_title: (o) => `${o.name} 2027 பலன்கள்: 12 ராசிகளுக்கும் | ${o.from} → ${o.to} (${o.date})`,
    full: 'முழு பலன் (இலவசம்)', year: '{rasi} ராசி 2027 முழு ஆண்டு பலன்', hash: (o) => `#${o.name.replace(/\s/g, '')}2027 #ராசிபலன்`,
    tags: (o) => [`${o.name} 2027`, `${o.alt.toLowerCase()} 2027`, o.rasi ? `${o.rasi} ராசி ${o.name}` : `${o.name} 2027 பலன்கள்`, o.rasi ? `${o.alt.toLowerCase()} 2027 ${o.slug}` : '12 ராசி பலன்', 'ராசி பலன்', 'RasiVani']
  },
  te: {
    font: "'Noto Sans Telugu', 'Nirmala UI'", move: 'మీ {hb} ఇంటి నుండి → {ha} ఇంటికి', hook_q: '{rasi} రాశికి ఎలా?',
    cta: 'మీ రాశికి పూర్తి ఫలాలు ఉచితం', cta_sub: 'నక్షత్ర వారీ ఫలం, పరిహారాలు, ముఖ్య తేదీలు', comment: 'మీ రాశిని కామెంట్‌లో చెప్పండి',
    note: 'చంద్ర రాశి ఆధారిత సాధారణ ఫలం (సంప్రదాయ నమ్మకం)', all12: '12 రాశులకూ ఫలాలు',
    short_title: (o) => `${o.rasi} రాశి ${o.name} 2027 ఫలం | ${o.verdict} #shorts`,
    long_title: (o) => `${o.name} 2027 ఫలాలు: 12 రాశులకు | ${o.from} → ${o.to} (${o.date})`,
    full: 'పూర్తి ఫలాలు (ఉచితం)', year: '{rasi} రాశి 2027 పూర్తి వార్షిక ఫలాలు', hash: (o) => `#${o.name.replace(/\s/g, '')}2027 #రాశిఫలాలు`,
    tags: (o) => [`${o.name} 2027`, `${o.alt.toLowerCase()} 2027 telugu`, o.rasi ? `${o.rasi} రాశి ${o.name}` : `${o.name} 2027 ఫలాలు`, o.rasi ? `${o.alt.toLowerCase()} 2027 ${o.slug}` : '12 రాశుల ఫలాలు', 'రాశి ఫలాలు', 'RasiVani']
  },
  hi: {
    font: "'Noto Sans Devanagari', 'Nirmala UI'", move: 'आपके {hb} भाव से → {ha} भाव में', hook_q: '{rasi} राशि पर असर?',
    cta: 'अपनी राशि का पूरा फल मुफ़्त', cta_sub: 'नक्षत्र अनुसार फल, उपाय, मुख्य तिथियाँ', comment: 'अपनी राशि कमेंट में बताएं',
    note: 'चंद्र राशि पर आधारित सामान्य फल (पारंपरिक मान्यता)', all12: 'सभी 12 राशियों का फल',
    short_title: (o) => `${o.rasi} राशि ${o.name} 2027 | ${o.verdict} #shorts`,
    long_title: (o) => `${o.name} 2027: सभी 12 राशियों पर प्रभाव | ${o.from} → ${o.to} (${o.date})`,
    full: 'पूरा फल (मुफ़्त)', year: '{rasi} राशि का पूरा वार्षिक राशिफल 2027', hash: (o) => `#${o.name.replace(/\s/g, '')}2027 #राशिफल`,
    tags: (o) => [`${o.name} 2027`, `${o.alt.toLowerCase()} 2027`, o.rasi ? `${o.rasi} राशि ${o.name}` : `${o.name} 2027 राशिफल`, o.rasi ? `${o.alt.toLowerCase()} 2027 ${o.slug}` : '12 राशियों का फल', 'राशिफल', 'RasiVani']
  }
};

const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? '')).replace(/\s+,/g, ',').trim();
const first = (s) => { const m = String(s).match(/^.*?[.।](\s|$)/); return (m ? m[0] : s).trim(); };
const noParen = (s) => String(s).replace(/\s*\(.*?\)\s*/g, '').trim();
const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
function clip(png, out, secs, w, h) {
  const fps = 30, n = Math.round(secs * fps);
  ff(['-loop', '1', '-t', String(secs), '-i', png, '-vf',
    `scale=${Math.round(w * 1.1)}:${Math.round(h * 1.1)},zoompan=z='1+0.05*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${w}x${h}:fps=${fps},fade=t=in:st=0:d=0.3,fade=t=out:st=${(secs - 0.3).toFixed(2)}:d=0.3,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-r', String(fps), out]);
}
function joinClips(clips, music, out, dir, crf) {
  const list = join(dir, 'list.txt'); writeFileSync(list, clips.map((c) => `file '${c}'`).join('\n'));
  const tmp = join(dir, 'video.mp4'); ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', tmp]);
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp]).toString().trim());
  const v = crf ? ['-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf)] : ['-c:v', 'copy'];
  ff(['-i', tmp, '-stream_loop', '-1', '-i', music, '-t', dur.toFixed(2), '-filter_complex', `[1:a]volume=0.9,afade=t=in:d=0.4,afade=t=out:st=${(dur - 2.5).toFixed(2)}:d=2.5[a]`, '-map', '0:v', '-map', '[a]', ...v, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
  return dur;
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(join(HERE, 'year-slides.html')).href);
const render = async (spec, file) => { const url = await page.evaluate((s) => window.draw(s), spec); writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };

function rasiSlides(p, lang, d, r, short) {
  const v = V[lang], U = P[lang], Y = YEAR_TXT[lang], X = AREA_TXT[lang], t = T[lang];
  const pv = vars(p, lang, d), x = rasiInfo(p, lang, d, r), name = t.rasi[r];
  const o = { ...pv, rasi: name, hb: Y.ord[x.hb - 1], ha: Y.ord[x.ha - 1] };
  const kick = `${pv.name} ${p.year}`;
  const slides = [
    [{ kind: 'hook', rasi: r, kicker: kick, title: name, sub: U.verdict[x.v], stars: x.sa, note: `${x.trend}${x.status ? '\n' + noParen(x.status) : ''}` }, short ? 4 : 6],
    [{ kind: 'planet', rasi: r, kicker: name, title: fill(v.move, o), status: `${pv.planet}: ${pv.from} → ${pv.to}`, dates: keyDateLines(p, lang, d).join('\n'), body: first(x.after) }, short ? 7 : 10],
    [{ kind: 'areas', rasi: r, kicker: name, title: fill(X.areas_h, { ...o, name: pv.name }).replace(/^.*?:\s*/, '') || X.areas_h, items: X.area.map((h, i) => [h, X.areas[p.planet][x.ha - 1][i]]) }, short ? 7 : 13]
  ];
  if (short) {
    slides.push([{ kind: 'planet', rasi: r, kicker: name, title: U.remedy_h, status: '', dates: '', body: Y.remedy[p.planet] }, 5]);
    slides.push([{ kind: 'cta', rasi: r, kicker: name, title: v.cta, sub: v.cta_sub, note: v.comment }, 5]);
  }
  return { slides, x, o };
}

for (const lang of LANGS) for (const key of KEYS) {
  const p = PEYARCHI.find((q) => q.key === key), d = peyarchiDates(p), v = V[lang], U = P[lang], Y = YEAR_TXT[lang], t = T[lang];
  const pv = vars(p, lang, d), base = join(OUT, lang, key);
  const tagO = { name: pv.name, alt: pv.alt };
  if (ONLY !== 'long') for (let r = 0; r < (Number(process.env.LIMIT) || 12); r++) {
    const dir = join(base, 'shorts', `${String(r + 1).padStart(2, '0')}-${RASI_SLUG[r]}`); mkdirSync(join(dir, 'work'), { recursive: true });
    const { slides, x, o } = rasiSlides(p, lang, d, r, true), clips = [];
    for (let i = 0; i < slides.length; i++) {
      const png = join(dir, 'work', `s${i}.png`); await render({ ...slides[i][0], w: 1080, h: 1920, font: v.font }, png);
      const mp4 = png.replace(/png$/, 'mp4'); clip(png, mp4, slides[i][1], 1080, 1920); clips.push(mp4);
    }
    const music = process.env[key === 'sani' ? 'MUSIC_SANI' : 'MUSIC_GURU'] || process.env.MUSIC_LONG;
    joinClips(clips, music, join(dir, `${key}-peyarchi-2027-${RASI_SLUG[r]}-${lang}.mp4`), join(dir, 'work'));
    const so = { ...o, verdict: U.verdict[x.v], slug: RASI_SLUG[r] };
    writeFileSync(join(dir, 'title.txt'), v.short_title(so));
    writeFileSync(join(dir, 'description.txt'), `${fill(U.lede, o)}\n${U.verdict[x.v]} ${'★'.repeat(x.sa)}${'☆'.repeat(5 - x.sa)}. ${x.trend}\n\n${v.full}: https://rasivani.com/${key}-peyarchi-${p.year}/${lang}/${RASI_SLUG[r]}/\n${fill(v.year, o)}: https://rasivani.com/rasi-palan-2027/${lang}/${RASI_SLUG[r]}/\n\n${keyDateLines(p, lang, d).join('\n')}\n\n${Y.science}\n\n${v.hash(pv)} #shorts`);
    writeFileSync(join(dir, 'tags.txt'), v.tags({ ...tagO, rasi: t.rasi[r], slug: RASI_SLUG[r] }).join(', '));
    console.log(lang, key, 'short', RASI_SLUG[r]);
  }
  if (ONLY !== 'shorts') {
    const dir = join(base, 'long'); mkdirSync(join(dir, 'work'), { recursive: true });
    const specs = [], chapters = []; let tsec = 0;
    const push = (s, secs) => { specs.push([s, secs]); tsec += secs; };
    push({ kind: 'hook', rasi: null, kicker: 'RasiVani', title: `${pv.name} ${p.year}`, sub: `${pv.from} → ${pv.to}`, note: `${pv.date}\n${v.all12}` }, 6);
    chapters.push([tsec, U.dates_h]);
    push({ kind: 'list', rasi: null, kicker: `${pv.name} ${p.year}`, title: U.dates_h, groups: [{ h: '', items: keyDateLines(p, lang, d) }] }, 11);
    chapters.push([tsec, v.all12]);
    push({ kind: 'table', rasi: null, kicker: `${pv.name} ${p.year}`, title: v.all12, rows: RASI_SLUG.map((_, r) => { const x = rasiInfo(p, lang, d, r); return [t.rasi[r], `${Y.ord[x.hb - 1]} → ${Y.ord[x.ha - 1]}`, x.sa]; }) }, 14);
    for (let r = 0; r < 12; r++) { chapters.push([tsec, t.rasi[r]]); rasiSlides(p, lang, d, r, false).slides.forEach(([s, secs]) => push(s, secs)); }
    chapters.push([tsec, U.remedy_h]);
    push({ kind: 'list', rasi: null, kicker: `${pv.name} ${p.year}`, title: U.remedy_h, groups: [{ h: '', items: [Y.remedy[p.planet], Y.remedy.all] }] }, 12);
    push({ kind: 'cta', rasi: null, kicker: 'RasiVani', title: v.cta, sub: v.cta_sub, note: v.comment }, 8);
    const clips = [];
    for (let i = 0; i < specs.length; i++) {
      const png = join(dir, 'work', `s${String(i).padStart(2, '0')}.png`); await render({ ...specs[i][0], w: 1920, h: 1080, font: v.font }, png);
      const mp4 = png.replace(/png$/, 'mp4'); clip(png, mp4, specs[i][1], 1920, 1080); clips.push(mp4);
    }
    const dur = joinClips(clips, process.env.MUSIC_LONG, join(dir, `${key}-peyarchi-2027-${lang}-all-12.mp4`), join(dir, 'work'), 30);
    const ts = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    writeFileSync(join(dir, 'title.txt'), v.long_title(pv));
    writeFileSync(join(dir, 'description.txt'), `${fill(U.hub_lede, pv)}\n\n0:00 ${pv.name} ${p.year}\n${chapters.map(([s, n]) => `${ts(s)} ${n}`).join('\n')}\n\n${v.full}: https://rasivani.com/${key}-peyarchi-${p.year}/${lang}/\n${fill(YEAR_TXT[lang].hub_h1 || '', { year: p.year })}: https://rasivani.com/rasi-palan-2027/${lang}/\n\n${keyDateLines(p, lang, d).join('\n')}\n${p.planet === 'saturn' ? Y.sani_note + '\n' : ''}${Y.science}\n\n${v.hash(pv)}`);
    writeFileSync(join(dir, 'tags.txt'), v.tags(tagO).join(', '));
    console.log(lang, key, 'long', Math.round(dur), 's');
  }
}
await browser.close();
