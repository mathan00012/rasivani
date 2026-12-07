/* RasiVani "month ahead" email for Full Life Pack buyers: one email a month for 12 months, on the purchase day.
   Built from the buyer's own chart with the same engine as the reports (Astro, Report, ReportText, ReportPlus),
   in the buyer's language. Used on the server by functions/api/monthly-run.js; works in a browser too. */
(function (root) {
  'use strict';
  const DAY = 86400000;
  const ONE = /^(-?\d{4})-(\d{1,2})-(\d{1,2})-(\d{1,2})-(\d{1,2})-(-?\d{1,3}\.\d{2})-(-?\d{1,3}\.\d{2})$/;

  function parseKey(key) {
    const m = ONE.exec(String(key || '').split('+')[0]);
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3], hh: +m[4], mm: +m[5], lat: +m[6], lon: +m[7] };
  }
  // Birth time zone when the order did not carry one: India for Indian coordinates, else from longitude
  function guessTz(inp) {
    if (inp.lat > 6 && inp.lat < 37.5 && inp.lon > 68 && inp.lon < 97.5) return 5.5;
    return Math.round(inp.lon / 15 * 2) / 2;
  }

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fill = (v, vars) => String(v).replace(/\{(\w+)\}/g, (_, n) => (vars && vars[n] != null ? vars[n] : ''));

  // opts: { key, tz, gender, lang, name, n (1-12), from (Date), openUrl, unsubUrl }
  function build(opts) {
    const { Astro, Report, ReportText, ReportPlus, RT } = root;
    const lang = RT[opts.lang] && RT[opts.lang].me_subject ? opts.lang : 'en';
    const inp = parseKey(opts.key);
    if (!inp) throw new Error('bad key');
    inp.tz = opts.tz != null && opts.tz !== '' && !isNaN(+opts.tz) ? +opts.tz : guessTz(inp);
    const from = opts.from || new Date();
    const c = Astro.computeChart(inp);
    const f = Report.analyse(c, { now: from, gender: opts.gender || undefined });
    const x = ReportText.make(lang), { s, pl, date, TT } = x;
    const S = x.S, E = RT.en;
    const t = (k, vars) => fill(S[k] != null ? S[k] : E[k], vars);
    const name = (opts.name || '').trim() || '';
    const to = new Date(+from + 29 * DAY);
    const month = `${date(from)} – ${date(to)}`;
    const n = opts.n || 1;

    // 1. Planet period
    const cb = f.dasha.currentB;
    const rules = f.S[cb.ad].rules.length ? f.S[cb.ad].rules : [f.S[cb.ad].house];
    const period = `<p><strong>${esc(s('sum_dasha_v', { md: pl(cb.md), ad: pl(cb.ad), end: date(cb.end) }))}</strong></p>
      <p>${esc(t('me_theme', { themes: x.listP(rules.map((h) => x.hm(h))) }))}</p>`;
    // 2. Jupiter and Saturn (same text as the report's transit section)
    const sky = ReportText.section('transit', f, { now: from }, x);
    // 3. Good days and care days in the next 30 days
    const P = {}; c.planets.forEach((p) => { P[p.key] = p; });
    const tara = ReportPlus.taraDays(f.star, f.moonRasi, inp.tz, inp.lat, inp.lon, 30, from);
    const dshort = (d) => d.toLocaleDateString(x.locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
    const good = tara.good.length
      ? `<ul>${tara.good.map((g) => `<li>${esc(dshort(g.d))}${g.t === 5 ? ' ★' : ''}</li>`).join('')}</ul><p style="color:#6b5f7a;font-size:13px">${esc(t('me_good_note'))}</p>`
      : `<p>${esc(t('me_none'))}</p>`;
    const avoid = tara.avoid.length ? `<p>${esc(t('me_avoid', { list: tara.avoid.map(dshort).join(', ').replace(/\.$/, '') }))}</p>` : '';
    // 4. Star birthday, if it falls in these 30 days
    const bd = ReportPlus.starBirthdays(f.star, P.sun.rasi, inp.tz, inp.lat, inp.lon, 0, from, 30)[0];
    const bday = bd ? `<p style="background:#fff8ec;border-left:4px solid #f2a516;padding:8px 12px">${esc(t('me_bday', { date: dshort(bd.d) }))}</p>` : '';
    // 5. One simple practice: the remedy of the running bhukti planet, with its classical source
    const REM = S.REM || E.REM;
    const src = S.src_remedies || (lang === 'en' ? E.src_remedies : '');
    const focus = `<p>${esc(REM[cb.ad] || REM[cb.md] || '')}</p>${src ? `<p style="color:#6b5f7a;font-size:13px;font-style:italic"><strong>${esc(t('lbl_texts'))}:</strong> ${esc(src)}</p>` : ''}`;

    const H = (k) => `<h2 style="font-size:17px;color:#c2185b;margin:22px 0 6px">${esc(t(k))}</h2>`;
    const disclaimer = (root.I18N.UI[lang] || root.I18N.UI.en).disclaimer;
    const subject = t('me_subject', { name: name || 'RasiVani', month });
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#23163f;max-width:620px;margin:0 auto"><p style="margin:0 0 18px"><a href="https://rasivani.com" style="text-decoration:none"><img src="https://rasivani.com/icons/icon-192.png" width="44" height="44" alt="RasiVani" style="vertical-align:middle;border-radius:10px;border:0"> <span style="font-size:21px;font-weight:bold;color:#2a1a5e;vertical-align:middle">RasiVani</span></a></p>
  <div style="background:#2a1a5e;color:#fff4df;padding:14px 18px;border-radius:10px 10px 0 0;font-weight:700">RasiVani · ${esc(month)}</div>
  <div style="border:1px solid #ecdcc8;border-top:0;padding:6px 18px 18px;border-radius:0 0 10px 10px">
  <p>${esc(t('me_hello', { name: name || '' }).replace(/\s+,/, ','))}</p>
  <p>${esc(t('me_intro', { month, n }))}</p>
  ${bday}
  ${H('me_period')}${period}
  ${H('me_sky')}${sky}
  ${H('me_good')}${good}${avoid}
  ${H('me_focus')}${focus}
  ${opts.openUrl ? `<p style="margin:24px 0"><a href="${esc(opts.openUrl)}" style="background:#c2185b;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:700">${esc(t('me_open'))}</a></p>` : ''}
  <p style="color:#6b5f7a;font-size:12px">${esc(disclaimer)}</p>
  <p style="color:#6b5f7a;font-size:12px">${esc(t('me_why', { n }))}${opts.unsubUrl ? ` <a href="${esc(opts.unsubUrl)}" style="color:#6b5f7a">${esc(t('me_unsub'))}</a>` : ''}</p>
  </div></div>`;
    return { subject, html, lang };
  }

  root.MonthAhead = { build, parseKey, guessTz };
})(typeof window !== 'undefined' ? window : globalThis);
