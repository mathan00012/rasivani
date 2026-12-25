/* RasiVani Personal Muhurtham Planner: good dates for 9 life events over the next 6 months,
   checked against the five limbs of the panchangam AND the buyer's own birth star (tara bala and
   chandra bala), for one person or two (bride and groom, husband and wife).
   Everything runs in the browser with js/astro.js. Rules are the commonly used lists from
   muhurta texts such as Muhurta Chintamani; regional almanacs differ a little, which the report says. */
(function (root) {
  'use strict';
  const A = root.Astro;
  const DAY = 86400000;
  // Nakshatra index: 0 Ashwini … 26 Revati. Weekday: 0 Sunday … 6 Saturday. Sun rasi: 0 Mesha … 11 Meena.
  const EVENTS = {
    wed: { nak: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], wd: [1, 3, 4, 5], sunAvoid: [3, 8], combust: true, lateKrishna: true },
    home: { nak: [3, 4, 11, 13, 16, 20, 22, 23, 25, 26], wd: [1, 3, 4, 5], sunAvoid: [3, 5, 8], combust: true, lateKrishna: true },
    biz: { nak: [0, 3, 4, 7, 11, 12, 13, 16, 20, 21, 25, 26], wd: [1, 3, 4, 5], lateKrishna: true },
    job: { nak: [0, 3, 4, 7, 11, 12, 13, 16, 20, 21, 25, 26], wd: [1, 3, 4, 5] },
    vehicle: { nak: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 26], wd: [1, 3, 4, 5] },
    land: { nak: [4, 6, 9, 11, 15, 16, 18, 20, 25, 26], wd: [1, 3, 4, 5] },
    baby: { nak: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], wd: [1, 3, 4, 5] },
    study: { nak: [0, 4, 6, 7, 12, 13, 14, 21, 22, 23, 26], wd: [0, 3, 4, 5] },
    travel: { nak: [0, 4, 6, 7, 12, 16, 21, 22, 26], wd: [1, 3, 4, 5] }
  };
  const ORDER = Object.keys(EVENTS);
  // Hard rules: Rikta tithis (Chaturthi, Navami, Chaturdashi) in either half and Amavasya (tithi 29) are never used.
  const BAD_TITHI = (t) => t === 29 || [3, 8, 13].includes(t % 15);
  // Vyatipata and Vaidhriti are avoided for the whole yoga; the other seven harsh yogas only lower the score.
  const HARD_YOGA = [16, 26];
  // Vishkambha, Atiganda, Shula, Ganda, Vyaghata, Vajra, Parigha
  const SOFT_YOGA = [0, 5, 8, 9, 12, 14, 18];
  const BAD_YOGA = HARD_YOGA.concat(SOFT_YOGA);
  const VISHTI = 6;
  const GOOD_TARA = [1, 3, 5, 7, 8]; // Sampat, Kshema, Sadhana, Mitra, Parama Mitra
  const BEST_TARA = [1, 5, 8];
  const GOOD_CB = [1, 3, 6, 7, 10, 11], BAD_CB = [4, 8, 12];
  const STEP = 0.25; // hours between checks (15 minutes)
  const MIN_LEN = 1; // a window must be at least one hour long

  const sep = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  const tara = (dayStar, birthStar) => ((dayStar - birthStar + 27) % 27) % 9;
  const cbala = (moonRasi, birthRasi) => ((moonRasi - birthRasi + 12) % 12) + 1;

  // Offset from UTC in hours for an IANA zone on one date (so clock times abroad follow summer time)
  function zoneTz(zone, d, fallback) {
    if (!zone) return fallback;
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
      const t = d.getTime() + 12 * 3600000, parts = {};
      f.formatToParts(new Date(t)).forEach((x) => { parts[x.type] = +x.value; });
      return (Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour % 24, parts.minute) - t) / 3600000;
    } catch (e) { return fallback; }
  }

  // One local calendar day: panchang every 15 minutes from sunrise to sunset, the three kalams, and which planets are combust
  function dayInfo(d, place) {
    const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
    const tz = zoneTz(place.zone, d, place.tz);
    const at = (h) => A.panchang({ y, m, d: dd, hh: Math.floor(h), mm: Math.round((h % 1) * 60), tz, lat: place.lat, lon: place.lon });
    const base = at(6);
    if (base.sunrise == null || base.sunset == null) return null;
    const rise = base.sunrise, set = base.sunset, samples = [];
    for (let h = Math.ceil(rise / STEP) * STEP; h <= set; h += STEP) samples.push({ h, p: at(h) });
    const noon = A.computeChart({ y, m, d: dd, hh: 12, mm: 0, tz, lat: place.lat, lon: place.lon });
    const P = {}; noon.planets.forEach((p) => { P[p.key] = p.lon; });
    const combust = { jupiter: sep(P.jupiter, P.sun) < 11, venus: sep(P.venus, P.sun) < 10 };
    const k = base.kalam;
    const inKalam = (h) => ['rahu', 'yama', 'gulika'].some((n) => h >= k[n][0] && h <= k[n][1]);
    return { d, tz, wd: base.weekday, rise, set, kalam: k, samples, sunRasi: base.sunRasi, combust, inKalam };
  }

  // Does the panchang at one moment suit the event, for every person?
  function okAt(ev, p, people) {
    if (BAD_TITHI(p.tithi) || HARD_YOGA.includes(p.yoga) || p.karana === VISHTI) return false;
    if (ev.lateKrishna && p.tithi >= 25) return false; // waning Ekadashi onwards
    if (!ev.nak.includes(p.nakshatra.index)) return false;
    return people.every((f) => GOOD_TARA.includes(tara(p.nakshatra.index, f.star)) && cbala(p.moonRasi, f.moonRasi) !== 8);
  }

  function bestWindow(ev, day, people) {
    let best = null, run = null;
    // Longest clean stretch, with a 2-hour head start for windows that begin before 11 AM (most ceremonies are held in the morning)
    const worth = (w) => w.end - w.start + (w.start < 11 ? 2 : 0);
    const close = () => { if (run && run.end - run.start >= MIN_LEN && (!best || worth(run) > worth(best))) best = run; run = null; };
    day.samples.forEach((s) => {
      if (!day.inKalam(s.h) && okAt(ev, s.p, people)) { if (!run) run = { start: s.h, end: s.h, p: s.p }; else run.end = s.h; }
      else close();
    });
    close();
    return best;
  }

  function score(ev, w, day, people) {
    const p = w.p;
    let sc = 0;
    people.forEach((f) => {
      if (BEST_TARA.includes(tara(p.nakshatra.index, f.star))) sc += 1;
      const cb = cbala(p.moonRasi, f.moonRasi);
      if (GOOD_CB.includes(cb)) sc += 1; else if (BAD_CB.includes(cb)) sc -= 1;
    });
    if (SOFT_YOGA.includes(p.yoga)) sc -= 1;
    if (p.tithi % 15 === 7) sc -= 0.5; // Ashtami
    if (p.tithi < 15) sc += 1; // waxing Moon
    if (w.end - w.start >= 3) sc += 1;
    if (day.wd === 4 || day.wd === 5) sc += 0.5; // Thursday, Friday: the most used days for auspicious starts
    const max = people.length * 2 + 2.5;
    return { sc, stars: sc / max >= 0.6 ? 3 : sc / max >= 0.3 ? 2 : 1 };
  }

  // people: [{ star, moonRasi }] (one or two); place: { lat, lon, tz }; from: Date; days
  function plan(people, place, opts = {}) {
    const days = opts.days || 183;
    const t = new Date((opts.from != null ? +opts.from : Date.now()) + place.tz * 3600000);
    const start = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1);
    const events = {}; ORDER.forEach((k) => { events[k] = []; });
    const care = people.map(() => []);
    const skipped = { month: 0, combust: 0 };
    let combustNote = { jupiter: false, venus: false };
    for (let i = 0; i < days; i++) {
      const d = new Date(start + i * DAY);
      const day = dayInfo(d, place);
      if (!day) continue;
      if (day.combust.jupiter) combustNote.jupiter = true;
      if (day.combust.venus) combustNote.venus = true;
      // Chandrashtama at midday for each person
      const mid = day.samples[Math.floor(day.samples.length / 2)];
      if (mid) people.forEach((f, j) => { if (cbala(mid.p.moonRasi, f.moonRasi) === 8) care[j].push(d); });
      ORDER.forEach((k) => {
        const ev = EVENTS[k];
        if (!ev.wd.includes(day.wd)) return;
        if (ev.sunAvoid && ev.sunAvoid.includes(day.sunRasi)) { if (k === 'wed') skipped.month++; return; }
        if (ev.combust && (day.combust.jupiter || day.combust.venus)) { if (k === 'wed') skipped.combust++; return; }
        const w = bestWindow(ev, day, people);
        if (!w) return;
        const sc = score(ev, w, day, people);
        events[k].push({ d, wd: day.wd, start: w.start, end: w.end, star: w.p.nakshatra.index, tithi: w.p.tithi, yoga: w.p.yoga,
          taras: people.map((f) => tara(w.p.nakshatra.index, f.star)), cbs: people.map((f) => cbala(w.p.moonRasi, f.moonRasi)),
          kalam: day.kalam, rise: day.rise, set: day.set, sc: sc.sc, stars: sc.stars });
      });
    }
    // Group care days into runs of consecutive days
    const runs = care.map((list) => list.reduce((acc, d) => {
      const last = acc[acc.length - 1];
      if (last && d - last.end <= DAY) last.end = d; else acc.push({ start: d, end: d });
      return acc;
    }, []));
    return { events, care: runs, from: new Date(start), to: new Date(start + (days - 1) * DAY), place, people: people.length, skipped, combustNote };
  }

  // The best few per event, shown in date order
  function top(list, n) {
    return list.slice().sort((a, b) => b.sc - a.sc || a.d - b.d).slice(0, n).sort((a, b) => a.d - b.d);
  }


  // ---------- Report sections (called from report-plus.js; text in js/rt5/<lang>.js) ----------
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const P = (arr) => arr.filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('');
  const hook = (t) => (t ? `<p class="rep-hook">${esc(t)}</p>` : '');
  const SHOW = 10;
  const dl = (x, d, o) => d.toLocaleDateString(x.locale, Object.assign({ timeZone: 'UTC' }, o || { day: 'numeric', month: 'short', year: 'numeric' }));
  // Decimal local hours to a clock time; the start is rounded up and the end down to 5 minutes, so the window only shrinks
  function clock(x, h, up) {
    const m = (up ? Math.ceil(h * 12) : Math.floor(h * 12)) * 5;
    return new Date(Date.UTC(2000, 0, 1) + m * 60000).toLocaleTimeString(x.locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
  }
  const span = (x, e) => `${clock(x, e.start, true)} – ${clock(x, e.end, false)}`;
  const tithiName = (x, t) => `${x.TT.tithi[t === 29 ? 15 : t % 15]} (${x.TT.paksha[t < 15 ? 'shukla' : 'krishna']})`;
  const starsOf = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  const names = (meta, x) => [meta.name || x.s('p_a'), (meta.other && meta.other.name) || x.s('p_b')];

  function eventTable(x, k, M) {
    const list = M.events[k], best = top(list, SHOW), { s, TT } = x;
    if (!list.length) return P([s('mh_none')]);
    const rows = best.map((e) => `<tr${e.stars === 3 ? ' class="hl"' : ''}><th scope="row">${esc(dl(x, e.d))}</th><td>${esc(TT.weekday[e.wd])}</td><td>${esc(span(x, e))}</td><td>${esc(TT.nak[e.star])} · ${esc(tithiName(x, e.tithi))}</td><td class="muh-stars" aria-label="${e.stars} / 3">${starsOf(e.stars)}</td></tr>`).join('');
    return `<div class="table-wrap"><table class="muh"><thead><tr><th scope="col">${esc(s('th_date'))}</th><th scope="col">${esc(s('lb_weekday'))}</th><th scope="col">${esc(s('th_time'))}</th><th scope="col">${esc(s('th_startithi'))}</th><th scope="col">${esc(s('th_rating'))}</th></tr></thead><tbody>${rows}</tbody></table></div>` +
      P([list.length > best.length ? s('mh_more', { n: list.length, k: best.length }) : s('mh_all', { n: list.length })]);
  }

  function section(key, f, meta, x) {
    const M = f.muh; if (!M) return '';
    const { s, TT, UI } = x, two = M.people === 2, [n1, n2] = names(meta, x);
    const total = ORDER.reduce((a, k) => a + M.events[k].length, 0);
    if (key === 'muhcard') {
      const who = [[two ? n1 : UI.birth_star, `${TT.nak[f.star]} · ${TT.rasi[f.moonRasi]}`]];
      if (two && f.couple) who.push([n2, `${TT.nak[f.couple.other.star]} · ${TT.rasi[f.couple.other.moonRasi]}`]);
      const rows = who.concat([[s('lb_evplace'), M.placeName], [s('lb_period'), `${dl(x, M.from)} – ${dl(x, M.to)}`]],
        ORDER.map((k) => [s('sec_muh_' + k), s('mh_count', { n: M.events[k].length })]));
      return hook(s(two ? 'mh_hook2' : 'mh_hook')) + `<dl class="detail-grid">${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` + P([s('mh_total', { n: total })]);
    }
    if (key === 'muhhow') {
      const items = ['mhw_1', 'mhw_2', two ? 'mhw_3b' : 'mhw_3', 'mhw_4', 'mhw_5', 'mhw_6'].map((k) => `<li>${esc(s(k))}</li>`).join('');
      return hook(s('mhw_hook')) + `<ul class="rep-pts">${items}</ul>` + P([s('mhw_stars'), s('mh_tz', { place: M.placeName })]);
    }
    if (key.startsWith('muh_')) {
      const k = key.slice(4);
      let extra = null;
      if (k === 'wed' && two && f.couple) extra = s('mh_por', { score: f.couple.por.score });
      if (k === 'baby') extra = s('mh_babynote');
      return hook(s('ev_' + k)) + eventTable(x, k, M) + P([extra]);
    }
    if (key === 'muhcare') {
      const fmt = (r) => (r.end - r.start < DAY ? dl(x, r.start, { day: 'numeric', month: 'short' }) : `${dl(x, r.start, { day: 'numeric', month: 'short' })} – ${dl(x, r.end, { day: 'numeric', month: 'short' })}`);
      const lines = M.care.map((runs, i) => `<h4>${esc(i ? n2 : n1)} · ${esc(TT.rasi[i ? f.couple.other.moonRasi : f.moonRasi])}</h4><p>${esc(runs.map(fmt).join(', ') || '–')}</p>`).join('');
      return hook(s('mc_hook')) + lines + P([s('mc_tip')]);
    }
    if (key === 'muhuse') return hook(s('mu_hook')) + `<ol class="rep-pts">${['mu_1', 'mu_2', 'mu_3', 'mu_4', 'mu_5'].map((k) => `<li>${esc(s(k))}</li>`).join('')}</ol>`;
    return '';
  }

  function teaser(key, f, x) {
    const M = f.muh; if (!M) return null;
    if (key.startsWith('muh_')) { const l = M.events[key.slice(4)] || []; return x.s('teaser_muh', { n: l.length, k: l.filter((e) => e.stars === 3).length }); }
    if (key === 'muhcare') return x.s('teaser_muhcare', { n: M.care.reduce((a, r) => a + r.length, 0) });
    return null;
  }

  // Cover takeaways (paid copy): the strongest next date for the five most asked events
  function take(f, meta, x) {
    const M = f.muh; if (!M) return [];
    const used = new Set();
    return ['wed', 'home', 'biz', 'job', 'vehicle'].map((k) => {
      const l = M.events[k]; if (!l.length) return x.s('tk_muh_none', { ev: x.s('sec_muh_' + k) });
      // A different day for each event where possible, so the cover gives five real choices
      const sorted = l.slice().sort((a, c) => c.sc - a.sc || a.d - c.d);
      const b = sorted.find((e) => !used.has(+e.d)) || sorted[0];
      used.add(+b.d);
      return x.s('tk_muh', { ev: x.s('sec_muh_' + k), date: dl(x, b.d), day: x.TT.weekday[b.wd], time: span(x, b) });
    });
  }

  const SECTIONS = ['muhcard', 'muhhow'].concat(ORDER.map((k) => 'muh_' + k), ['muhcare', 'muhuse', 'method']);
  root.Muhurtham = { plan, top, EVENTS, ORDER, SECTIONS, tara, cbala, BAD_YOGA, section, teaser, take, zoneTz };
})(typeof window !== 'undefined' ? window : globalThis);
