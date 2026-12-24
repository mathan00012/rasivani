/* RasiVani: sections for the newer paid reports (Couple Match, Birth Star Secrets, Baby Naming Guide,
   Job & Exam Timing, Abroad & NRI). report-text.js calls ReportPlus.section() for any section key it
   does not know. Text lives in js/rt3/<lang>.js (merged into window.RT[lang]); star names, planets and
   panchangam terms come from js/i18n.js. Every calculation runs in the browser. */
(function (root) {
  'use strict';
  const STAR_LORD = ['ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury'];
  const GANA = 'DMRMDMDDRRMMDRDRDRRMMDRRMMD';
  const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
  const RAJJU = [0, 1, 2, 3, 4, 3, 2, 1, 0];
  const NADI = [0, 1, 2, 2, 1, 0];
  // The real stars of each nakshatra (modern names), distance of the brightest in light-years (approx.), and a special fact key
  const SKY = [
    ['Sheratan & Mesarthim (β, γ Arietis)', 60], ['35, 39 & 41 Arietis', 160], ['the Pleiades cluster (M45)', 444, 'pleiades'],
    ['Aldebaran (α Tauri)', 65, 'aldebaran'], ['Meissa (λ Orionis)', 1100], ['Betelgeuse (α Orionis)', 550, 'betelgeuse'],
    ['Castor & Pollux (α, β Geminorum)', 34, 'gemini'], ['Asellus Australis (δ Cancri)', 131, 'beehive'], ['the head of Hydra (ε Hydrae)', 129],
    ['Regulus (α Leonis)', 79, 'regulus'], ['Zosma & Chertan (δ, θ Leonis)', 58], ['Denebola (β Leonis)', 36],
    ['the five stars of Corvus', 154, 'hasta'], ['Spica (α Virginis)', 250, 'spica'], ['Arcturus (α Boötis)', 37, 'arcturus'],
    ['Zubenelgenubi (α Librae)', 77], ['Dschubba (δ Scorpii)', 440], ['Antares (α Scorpii)', 550, 'antares'],
    ['Shaula (λ Scorpii)', 570, 'mula'], ['Kaus Australis (ε Sagittarii)', 143], ['Nunki (σ Sagittarii)', 228],
    ['Altair (α Aquilae)', 17, 'altair'], ['Delphinus (β Delphini)', 101], ['Sadachbia (γ Aquarii)', 158, 'shatabhisha'],
    ['Markab (α Pegasi)', 133], ['Alpheratz (α Andromedae)', 97], ['ζ Piscium', 148, 'revati']
  ];
  const DAY = 86400000;
  const tzNow = () => -new Date().getTimezoneOffset() / 60;
  const tzLabel = (tz) => 'UTC' + (tz >= 0 ? '+' : '−') + Math.floor(Math.abs(tz)) + (Math.abs(tz) % 1 ? ':' + String(Math.round((Math.abs(tz) % 1) * 60)).padStart(2, '0') : '');

  // Walk local calendar days from today in time zone tz, calling fn(date, panchang at hh:mm)
  function walkDays(n, tz, lat, lon, hh, mm, fn, from) {
    const t = new Date((from != null ? +from : Date.now()) + tz * 3600000);
    for (let i = 0; i < n; i++) {
      const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + i));
      fn(d, root.Astro.panchang({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh, mm, tz, lat, lon }));
    }
  }

  // Star birthday: the day in the birth solar month (Sun in the same sidereal sign) when the birth star runs
  // at sunrise and for 6 nazhikas (2 h 24 min) after it. Sunrise is taken as 6 AM local, so the check is at 8:24.
  function starBirthdays(star, sunRasi, tz, lat, lon, years, from, days) {
    const hits = [];
    walkDays(days || Math.round(years * 365.25) + 31, tz, lat, lon, 8, 24, (d, p) => {
      if (p.sunRasi === sunRasi && p.nakshatra.index === star) {
        const last = hits[hits.length - 1];
        if (last && d - last.d <= DAY) return; // same run of the star
        if (last && d - last.d < 40 * DAY) { last.twice = true; hits.push({ d, twice: true, second: true }); return; }
        hits.push({ d });
      }
    }, from);
    return hits;
  }

  // Tara bala: count from the birth star to the day's star. Good taras: Sampat, Kshema, Sadhana, Mitra, Parama Mitra.
  function taraDays(star, moonRasi, tz, lat, lon, n, from) {
    const out = [], avoid = [];
    walkDays(n, tz, lat, lon, 9, 0, (d, p) => {
      const t = ((p.nakshatra.index - star + 27) % 27) % 9;
      const chandra = p.moonRasi === (moonRasi + 7) % 12;
      if (chandra) avoid.push(d);
      else if ([1, 3, 5, 7, 8].includes(t)) out.push({ d, t, star: p.nakshatra.index, wd: d.getUTCDay() });
    }, from);
    return { good: out, avoid };
  }

  // Facts that need the birth data (not only the chart). Called from reports-page.js after Report.analyse().
  function extras(c, inp, f, opts = {}) {
    const P = {}; c.planets.forEach((p) => { P[p.key] = p; });
    const tz = opts.tz != null ? opts.tz : tzNow();
    const elong = (P.moon.lon - P.sun.lon + 360) % 360;
    const pan = root.Astro.panchang(inp);
    const plus = {
      tz, tzLabel: tzLabel(tz), star: c.nakshatra.index, pada: c.nakshatra.pada, moonLon: P.moon.lon, sunRasi: P.sun.rasi,
      panch: pan, illum: Math.round((1 - Math.cos(elong * Math.PI / 180)) / 2 * 100), waxing: elong < 180
    };
    if (opts.birthdays) plus.birthdays = starBirthdays(plus.star, P.sun.rasi, tz, inp.lat, inp.lon, opts.birthdays);
    if (opts.tara) plus.tara = taraDays(plus.star, c.moonRasi, tz, inp.lat, inp.lon, opts.tara);
    f.plus = plus;
    return f;
  }

  // Two people: who is the bride for the porutham count, their match, and shared marriage windows
  function couple(fA, fB, genderA) {
    const a = { star: fA.star, rasi: fA.moonRasi }, b = { star: fB.star, rasi: fB.moonRasi };
    const aIsGirl = genderA === 'f';
    const por = root.Astro.porutham(aIsGirl ? a : b, aIsGirl ? b : a);
    const overlap = [];
    fA.marriage.periods.forEach((p) => fB.marriage.periods.forEach((q) => {
      const s = Math.max(p.start, q.start), e = Math.min(p.end, q.end);
      if (e - s > 30 * DAY) overlap.push({ start: new Date(s), end: new Date(e), a: p, b: q });
    }));
    overlap.sort((x, y) => x.start - y.start);
    fA.couple = { other: fB, por, overlap, aIsGirl };
    return fA;
  }

  // ---------- helpers ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const P = (arr) => arr.filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('');
  const grid = (rows) => `<dl class="detail-grid">${rows.filter(Boolean).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  const hook = (t) => (t ? `<p class="rep-hook">${esc(t)}</p>` : '');
  const D = (x, k) => (x.S[k] != null ? x.S[k] : root.RT.en[k]);
  const arr = (x, k, i) => { const a = D(x, k); const e = root.RT.en[k]; return (a && a[i] != null ? a[i] : e && e[i]) || ''; };
  // Dates in UTC fields (local calendar days built by walkDays)
  const dUTC = (x, d, o) => d.toLocaleDateString(x.locale, Object.assign({ timeZone: 'UTC' }, o || { day: 'numeric', month: 'long', year: 'numeric' }));

  function sylCount(dev) {
    const ch = [...(dev || '')]; let n = 0;
    for (let i = 0; i < ch.length; i++) {
      const c = ch[i].charCodeAt(0);
      if (c >= 0x904 && c <= 0x914) n++;
      else if (c >= 0x915 && c <= 0x939 && ch[i + 1] !== '्') n++;
    }
    return n;
  }
  // Paraskara Grihya Sutra 1.17: boys two or four syllables, girls an odd number
  const followsRule = (dev, boy) => { const n = sylCount(dev); return !!n && (boy ? n === 2 || n === 4 : n % 2 === 1); };

  let BN = null;
  const baby = () => (BN || (root.BabyNames && root.BabyNamesData ? (BN = root.BabyNames.make(root.BabyNamesData.names, root.BabyNamesData.meanings)) : null));

  function skyMonth(x, f) {
    // A star is highest at midnight when the Sun is opposite it. Sun enters sidereal Mesha around 14 April.
    const lon = (f.star + 0.5) * 360 / 27, opp = (lon + 180) % 360;
    const d = new Date(Date.UTC(2026, 3, 14) + opp / 360 * 365.25 * DAY);
    return d.toLocaleDateString(x.locale, { month: 'long', timeZone: 'UTC' });
  }

  function starLines(x, f, full) {
    const { s, TT } = x, sky = SKY[f.star], year = new Date().getFullYear() - sky[1];
    const out = [s('sky_main', { star: TT.nak[f.star], west: sky[0], ly: sky[1].toLocaleString(x.locale), year: year > 0 ? String(year) : s('bce', { y: -year }) })];
    out.push(s('sky_month', { month: skyMonth(x, f) }));
    if (sky[2]) out.push(D(x, 'FACT')[sky[2]] || root.RT.en.FACT[sky[2]]);
    if (full) out.push(s('sky_moon'), s('sky_vedic'));
    return out;
  }

  function periodRows(x, rows, introKey) { return root.ReportText.periodTable(x, rows, introKey); }

  function section(key, f, meta, x) {
    const { s, pl, list, hn, hm, lv, date, TT, UI } = x;
    const L = f.plus || {};
    const star = TT.nak[f.star], deity = arr(x, 'DEITY', f.star), symbol = arr(x, 'SYMBOL', f.star);
    const gana = s('gn_' + GANA[f.star]), animal = arr(x, 'ANIMAL', YONI[f.star]);
    switch (key) {
      // ----- Birth Star Secrets -----
      case 'starcard':
        return hook(s('sc_hook')) + grid([[UI.birth_star, `${star} · ${UI.pada} ${f.pada}`], [UI.moon_sign, TT.rasi[f.moonRasi]], [UI.lagna, TT.rasi[f.lagna]],
          [s('bas_starlord'), pl(STAR_LORD[f.star % 9])], [s('lb_deity'), deity.split(/[,،]/)[0]], [s('lb_animal'), animal], [s('lb_gana'), gana]]);
      case 'sky': return hook(s('sky_hook')) + P(starLines(x, f, true));
      case 'deity': return hook(s('dt_hook')) + P([s('dt_line', { star, deity, symbol }), s('dt_tip', { deity: deity.split(/[,،]/)[0] })]);
      case 'panch': {
        const p = L.panch; if (!p) return '';
        return hook(s('pn_hook')) + grid([[s('lb_weekday'), TT.weekday[p.weekday]], [s('lb_tithi'), `${TT.tithi[p.tithi === 29 ? 15 : p.tithi % 15]} · ${TT.paksha[p.paksha]}`],
          [UI.birth_star, TT.nak[p.nakshatra.index]], [s('lb_yoga'), TT.yoga[p.yoga]], [s('lb_karana'), TT.karana[p.karana]], [s('lb_moonlit'), L.illum + '%']]) +
          P([s(L.waxing ? 'pn_moon_wax' : 'pn_moon_wane', { pct: L.illum }), s('pn_tithi'), s('pn_yoga')]);
      }
      case 'birthday': {
        const b = L.birthdays || [];
        if (!b.length) return P([s('bd_none')]);
        const rows = b.map((h) => `<tr><th scope="row">${esc(dUTC(x, h.d, { year: 'numeric' }))}</th><td>${esc(dUTC(x, h.d, { day: 'numeric', month: 'long' }))}${h.twice ? ' *' : ''}</td><td>${esc(TT.weekday[h.d.getUTCDay()])}</td></tr>`).join('');
        return hook(s('bd_hook')) + P([s('bd_intro', { star, sign: TT.rasi[L.sunRasi] })]) +
          `<div class="table-wrap"><table><thead><tr><th scope="col">${esc(s('th_year'))}</th><th scope="col">${esc(s('th_date'))}</th><th scope="col">${esc(s('lb_weekday'))}</th></tr></thead><tbody>${rows}</tbody></table></div>` +
          P([b.some((h) => h.twice) ? s('bd_twice') : null, s('bd_note', { tz: L.tzLabel })]);
      }
      case 'starnature':
        return hook(s('sn_hook')) + grid([[s('lb_gana'), gana], [s('lb_animal'), animal], [s('lb_nadi'), arr(x, 'NADI', NADI[f.star % 6])], [s('lb_rajju'), arr(x, 'RAJJU', RAJJU[f.star % 9])]]) +
          P([s('sn_gana_' + GANA[f.star]), s('sn_nadi')]);

      // ----- Baby Naming Guide -----
      case 'babycard': {
        const B = baby(), lt = B ? B.letters(f.star, f.pada, x.lang) : [];
        return hook(s('bc_hook', { star, pada: f.pada, letter: lt[0] || '' })) + grid([[UI.birth_star, `${star} · ${UI.pada} ${f.pada}`], [UI.moon_sign, TT.rasi[f.moonRasi]],
          [s('lb_letter'), lt.join(' / ')], [s('lb_deity'), deity.split(/[,،]/)[0]], [s('lb_animal'), animal]]);
      }
      case 'letters': {
        const B = baby(); if (!B) return '';
        const lt = B.letters(f.star, f.pada, x.lang);
        const all = [1, 2, 3, 4].map((p) => `${UI.pada} ${p}: ${B.letters(f.star, p, x.lang)[0]}`);
        return hook(s('lt_hook')) + P([s('lt_main', { star, pada: f.pada, letter: lt[0] }) + (lt.length > 1 ? ' ' + s('lt_also', { list: list(lt.slice(1)) }) : ''),
          s('lt_all', { star, list: all.join(' · ') })]);
      }
      case 'names': {
        const B = baby(); if (!B) return '';
        const boy = f.gender !== 'f';
        const mine = B.forPada(x.lang, f.star, f.pada);
        const others = [1, 2, 3, 4].filter((p) => p !== f.pada).map((p) => B.forPada(x.lang, f.star, p));
        const devOf = {}; B.DATA[f.star].forEach((d) => [...d.boys, ...d.girls].forEach((n) => { devOf[n.lat] = n.dev; }));
        const li = (n, isBoy) => `<li><strong>${esc(n.name)}</strong>${x.lang !== 'en' ? ` <span class="muted">(${esc(n.latin)})</span>` : ''}${followsRule(devOf[n.latin], isBoy) ? ' ★' : ''} · ${esc(n.meaning)}</li>`;
        const block = (head, names, isBoy) => (names.length ? `<h4>${esc(head)}</h4><ul class="names">${names.map((n) => li(n, isBoy)).join('')}</ul>` : '');
        const first = boy ? 'boys' : 'girls', second = boy ? 'girls' : 'boys';
        let html = P([s('nm_intro')]);
        if (!mine[first].length) html += P([s('nm_none')]);
        html += block(s('nm_' + first, { letter: mine.letter }), mine[first], boy);
        const more = others.flatMap((o) => o[first]).slice(0, 16);
        html += block(s('nm_more', { star }), more, boy);
        html += block(s('nm_' + second, { letter: mine.letter }), mine[second].slice(0, 8), !boy);
        return html;
      }
      case 'namerules': {
        const B = baby(); const boy = f.gender !== 'f';
        let n = 0, tot = 0;
        if (B) B.DATA[f.star].forEach((d) => (boy ? d.boys : d.girls).forEach((nm) => { if (nm.dev) { tot++; if (followsRule(nm.dev, boy)) n++; } }));
        return hook(s('nr_hook')) + P([s('nr_rule'), s('nr_girl'), tot ? s('nr_count', { n, tot, star }) : null, s('nr_day'), s('nr_tip')]);
      }

      // ----- Job & Exam Timing -----
      case 'jobcard': {
        const J = f.jobs, C = f.career, cb = f.dasha.currentB, nx = J.periods.find((p) => p.out === 'good');
        return hook(s('jc_hook')) + grid([[s('sum_dasha'), s('sum_dasha_v', { md: pl(cb.md), ad: pl(cb.ad), end: date(cb.end) })], [s('lb_six'), lv(J.level)],
          [s('sec_career'), lv(C.tenth.lordLevel)], [s('lb_mode'), s('mode_' + C.workMode)], [s('lb_govt'), s(C.govt ? 'yes' : 'no')],
          [s('lb_next'), nx ? `${date(nx.start)} – ${date(nx.end)}` : '–']]);
      }
      case 'exam': {
        const J = f.jobs, out = [s('ex_' + J.level), ...root.ReportText.houseBlock(x, J.sixth, f)];
        out.push(J.upachaya.length ? s('ex_upa', { list: list(J.upachaya.map(pl)) }) : s('ex_upa_none'));
        if (J.fighters.length) out.push(s('ex_fight', { list: list(J.fighters.map(pl)) }));
        out.push(s('ed_subjects', { list: x.listP(f.education.studyPlanets.slice(0, 2).map((k) => (x.S.ED || root.RT.en.ED)[k])) }));
        if (f.career.govt) out.push(s('car_govt'));
        return hook(s('ex_hook')) + P(out);
      }
      case 'pjobs': {
        const rows = f.jobs.periods;
        return P([s('per_intro_jobs')]) + `<div class="table-wrap"><table class="year12"><thead><tr><th scope="col">${esc(s('th_period'))}</th><th scope="col">${esc(s('th_from'))}</th><th scope="col">${esc(s('th_to'))}</th><th scope="col">${esc(s('yr_outlook'))}</th></tr></thead><tbody>${
          rows.map((r) => `<tr><th scope="row">${esc(pl(r.md))} – ${esc(pl(r.ad))}</th><td>${esc(date(r.start))}</td><td>${esc(date(r.end))}</td><td class="out-${r.out}">${esc(s('yr_' + r.out))}${r.jup ? ' · ' + esc(s('per_jup')) : ''}</td></tr>`).join('')}</tbody></table></div>`;
      }
      case 'tara': {
        const T = L.tara; if (!T) return '';
        const TN = D(x, 'TARA');
        const rows = T.good.map((g) => `<tr${g.t === 5 ? ' class="hl"' : ''}><th scope="row">${esc(dUTC(x, g.d, { day: 'numeric', month: 'short' }))}</th><td>${esc(TT.weekday[g.wd])}</td><td>${esc(TN[g.t])}${g.t === 5 ? ' ★' : ''}</td></tr>`).join('');
        return hook(s('ta_hook')) + P([s('ta_how', { star })]) +
          `<div class="table-wrap"><table class="tara"><thead><tr><th scope="col">${esc(s('th_date'))}</th><th scope="col">${esc(s('lb_weekday'))}</th><th scope="col">${esc(s('th_tara'))}</th></tr></thead><tbody>${rows}</tbody></table></div>` +
          P([s('ta_star'), T.avoid.length ? s('ta_avoid', { list: T.avoid.map((d) => dUTC(x, d, { day: 'numeric', month: 'short' })).join(', ') }) : null, s('ta_note', { tz: L.tzLabel })]);
      }

      // ----- Abroad & NRI -----
      case 'abroadcard': {
        const A = f.abroad, nx = A.periods[0];
        return hook(s('ac_hook')) + grid([[s('lb_signs'), s('ac_count', { n: A.list.length, of: 8 })], [s('lb_level'), s('abl_' + A.level)],
          [s('lb_12'), s('ac_l12', { planet: pl(root.Report.RASI_LORD[(f.lagna + 11) % 12]), house: hn(f.S[root.Report.RASI_LORD[(f.lagna + 11) % 12]].house) })],
          [s('lb_next_abroad'), nx ? `${date(nx.start)} – ${date(nx.end)}` : '–']]);
      }
      case 'abroad': {
        const A = f.abroad;
        const items = A.list.map((it) => `<li>${esc(s('ab_' + it.key, { planet: it.planet ? pl(it.planet) : '', house: it.house ? hn(it.house) : '', list: it.list ? list(it.list.map(pl)) : '', sign: it.sign != null ? TT.rasi[it.sign] : '' }))}</li>`);
        return hook(s('ab_hook')) + P([s('ab_' + A.level)]) + (items.length ? `<ul>${items.join('')}</ul>` : '') + P([f.career.foreign ? s('car_foreign') : null]);
      }
      case 'pabroad': return periodRows(x, f.abroad.periods, 'per_intro_abroad');
      case 'home': {
        const H = f.abroad.fourth;
        return hook(s('ho_hook')) + P([...root.ReportText.houseBlock(x, H, f), s(H.lordLevel === 'weak' ? 'ho_weak' : 'ho_strong'), s('ho_tip')]);
      }

      // ----- Couple Match -----
      case 'cplcard': {
        const C = f.couple; if (!C) return '';
        const o = C.other, n1 = meta.name || s('p_a'), n2 = (meta.other && meta.other.name) || s('p_b');
        return hook(s('cc_hook')) + grid([[n1, `${TT.nak[f.star]} · ${TT.rasi[f.moonRasi]}`], [n2, `${TT.nak[o.star]} · ${TT.rasi[o.moonRasi]}`],
          [s('lb_score'), `${C.por.score} / 10`], [s('lb_verdict'), s('vd_' + C.por.verdict)], [TT.porutham.rajju, s(C.por.rajjuOk ? 'ok' : 'notok')], [TT.porutham.vedha, s(C.por.vedhaOk ? 'ok' : 'notok')]]);
      }
      case 'cplwhy': {
        const C = f.couple; if (!C) return '';
        const W = (root.MatchWhy && (root.MatchWhy[x.lang] || root.MatchWhy.en)) || null;
        const WE = root.MatchWhy && root.MatchWhy.en;
        const full = C.por.items.filter((i) => i.v === 2).length, part = C.por.items.filter((i) => i.v === 1).length;
        const why = (k, v) => { const a = (W && W.items[k]) || (WE && WE.items[k]) || []; return a[v] || a[v === 1 ? 2 : v] || ''; };
        const mark = ['✗', '½', '✓'];
        return hook(s('cw_hook')) + P([W ? W.intro.replace('{full}', full).replace('{part}', part).replace('{score}', C.por.score) : '']) +
          `<ul class="por-list">${C.por.items.map((i) => `<li class="v${i.v}"><strong>${mark[i.v]} ${esc(TT.porutham[i.key])}</strong><br>${esc(why(i.key, i.v))}</li>`).join('')}</ul>` +
          P([W ? W.key_note : '', s('cw_tip')]);
      }
      case 'cplmangal': {
        const C = f.couple; if (!C) return '';
        const o = C.other, n1 = meta.name || s('p_a'), n2 = (meta.other && meta.other.name) || s('p_b');
        const has = (g) => g.mangal.level === 'present' || g.mangal.level === 'mild';
        const out = [`${n1}: ${s('mg_short_' + f.mangal.level)}`, `${n2}: ${s('mg_short_' + o.mangal.level)}`];
        out.push(has(f) && has(o) ? s('cm_both') : has(f) || has(o) ? s('cm_one', { a: has(f) ? n1 : n2, b: has(f) ? n2 : n1 }) : s('cm_none'));
        const rk = (g) => (g.rk.length ? g.rk.map((r) => s('rk_yes', { planet: pl(r.key), house: hn(r.house) })).join(' ') : s('rk_none'));
        out.push(`${n1}: ${rk(f)}`, `${n2}: ${rk(o)}`);
        return hook(s('cm_hook')) + P(out);
      }
      case 'cpltime': {
        const C = f.couple; if (!C) return '';
        if (!C.overlap.length) return hook(s('ct_hook')) + P([s('ct_none')]);
        return hook(s('ct_hook')) + P([s('ct_intro')]) + `<ul>${C.overlap.slice(0, 5).map((w) => `<li>${esc(date(w.start))} – ${esc(date(w.end))}</li>`).join('')}</ul>` + P([s('ct_tip')]);
      }
      case 'cpldasha': {
        const C = f.couple; if (!C) return '';
        const n1 = meta.name || s('p_a'), n2 = (meta.other && meta.other.name) || s('p_b');
        const line = (n, g) => `${n}: ${s('sum_dasha_v', { md: pl(g.dasha.currentB.md), ad: pl(g.dasha.currentB.ad), end: date(g.dasha.currentB.end) })}`;
        const heavy = (g) => ['saturn', 'rahu', 'ketu'].includes(g.dasha.currentMd.lord);
        return P([line(n1, f), line(n2, C.other), heavy(f) !== heavy(C.other) ? s('cd_balance') : heavy(f) ? s('cd_both_heavy') : s('cd_light'), s('cd_tip')]);
      }
      case 'cplsky': {
        const C = f.couple; if (!C) return '';
        const n1 = meta.name || s('p_a'), n2 = (meta.other && meta.other.name) || s('p_b');
        const one = (n, g) => `<h4>${esc(n)} · ${esc(TT.nak[g.star])}</h4>${P(starLines(x, g, false).slice(0, 2).concat([s('dt_line', { star: TT.nak[g.star], deity: arr(x, 'DEITY', g.star), symbol: arr(x, 'SYMBOL', g.star) })]))}`;
        return hook(s('cs_hook')) + one(n1, f) + one(n2, C.other);
      }
    }
    // Personal Muhurtham Planner
    return root.Muhurtham ? root.Muhurtham.section(key, f, meta, x) : '';
  }

  function teaser(k, f, x) {
    const { s } = x, L = f.plus || {};
    switch (k) {
      case 'sky': case 'cplsky': return s('teaser_sky');
      case 'deity': return s('teaser_deity');
      case 'panch': return s('teaser_panch');
      case 'birthday': return L.birthdays ? s('teaser_birthday', { n: L.birthdays.length }) : null;
      case 'names': { const B = baby(); if (!B) return null; const m = B.forPada(x.lang, f.star, f.pada); return s('teaser_names', { n: m.boys.length + m.girls.length }); }
      case 'tara': return L.tara ? s('teaser_tara', { n: L.tara.good.length }) : null;
      case 'pjobs': return s('teaser_periods', { n: f.jobs.periods.filter((p) => p.out === 'good').length });
      case 'pabroad': return s('teaser_periods', { n: f.abroad.periods.length });
      case 'abroad': return s('teaser_abroad', { n: f.abroad.list.length });
      case 'cplwhy': return s('teaser_cplwhy');
      case 'cpltime': return f.couple ? s('teaser_periods', { n: f.couple.overlap.length }) : null;
    }
    return root.Muhurtham ? root.Muhurtham.teaser(k, f, x) : null;
  }

  root.ReportPlus = { extras, couple, section, teaser, starBirthdays, taraDays, sylCount, SKY };
})(typeof window !== 'undefined' ? window : globalThis);
