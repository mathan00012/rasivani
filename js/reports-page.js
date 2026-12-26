/* RasiVani paid reports page: free preview, Razorpay payment, unlock, PDF and email.
   The analysis runs in the browser (js/report.js). The server (Cloudflare Pages Functions in
   /functions/api) only creates the Razorpay order, verifies payment and sends the email. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  const SUPPORT = document.body.dataset.support || 'hello@rasivani.com';
  let RV, product = 'complete', current = null, focus = ''; // focus: the one report a page link asked for (?report=) // current = { inp, f, meta, key, unlocked, pid, token, email }

  const lang = () => RV.lang();
  // Local price (₹ in India, 4.99 / 9.99 in the buyer's currency elsewhere). The server decides again at checkout.
  let PRICE = null;
  const money = (k) => (PRICE && PRICE.prices[k] ? PRICE.symbol + PRICE.prices[k] : '₹' + ReportText.PRODUCTS[k].price);
  fetch('/api/price').then((x) => (x.ok ? x.json() : null)).then((p) => { if (p && p.prices) { PRICE = p; paintPrices(); } }).catch(() => {});
  function paintPrices() {
    $$('.prod').forEach((el) => { const pr = $('.prod-price', el); if (pr) pr.textContent = money(el.dataset.product); });
    const buy = $('#rep-buy'); if (buy && window.RT) buy.textContent = r('btn_buy', { price: money(current ? current.product : product) });
  }
  // Google Analytics events (js/analytics.js; does nothing until SITE.gaId is set). Only the report type and price
  // are sent: never names, birth details, places, email or phone.
  const track = (name, k, extra) => {
    if (!window.rvTrack) return;
    const value = PRICE && PRICE.prices[k] ? +PRICE.prices[k] : ReportText.PRODUCTS[k] ? +ReportText.PRODUCTS[k].price : 0;
    window.rvTrack(name, Object.assign({ product: k, value, currency: PRICE ? PRICE.currency : 'INR' }, extra || {}));
  };
  const loaded = {};
  function loadScript(src) {
    if (!loaded[src]) loaded[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error('load ' + src)); }; document.head.appendChild(s); });
    return loaded[src];
  }
  async function ensureText(l) {
    await loadScript('js/rt/en.js'); await loadScript('js/rt3/en.js'); await loadScript('js/rt5/en.js');
    if (l !== 'en') { try { await loadScript(`js/rt/${l}.js`); await loadScript(`js/rt3/${l}.js`); await loadScript(`js/rt5/${l}.js`); } catch (e) { /* falls back to English */ } }
    await loadScript('js/rt4.js'); window.RT4.apply();
  }
  // Data needed only by some reports, loaded when first used
  const PROD = (k) => ReportText.PRODUCTS[k] || {};
  async function ensureData(p) {
    if (PROD(p).baby) { await loadScript('js/nak-letters.js'); await loadScript('js/babynames-core.js'); await loadScript('js/babynames-data.js'); }
    if (PROD(p).two) await loadScript('js/match-why.js');
    if (PROD(p).muh) await loadScript('js/muhurtham.js');
  }
  // Muhurtham Planner: a second person is optional (tick box); other two-person reports always need one
  const needTwo = (p) => !!PROD(p).two || (!!PROD(p).opt2 && !!$('#r-two') && $('#r-two').checked);
  // Good dates are worked out for the city where the events happen (sunrise and Rahu kalam move with the place)
  function evPlace() {
    const p = RV.readPlace && $('#r3-place') ? RV.readPlace('r3') : null;
    return p || { name: current.inp.place.name, lat: current.inp.lat, lon: current.inp.lon, tz: current.inp.tz };
  }
  function planMuh(c) {
    if (!c.evPlace) c.evPlace = evPlace();
    const people = [c.f, c.f.couple && c.f.couple.other].filter(Boolean).map((g) => ({ star: g.star, moonRasi: g.moonRasi }));
    c.f.muh = Muhurtham.plan(people, c.evPlace);
    c.f.muh.placeName = c.evPlace.name;
  }
  const r = (k, vars) => {
    const S = (window.RT && (window.RT[lang()] || window.RT.en)) || {}, E = (window.RT && window.RT.en) || {};
    let v = S[k] != null ? S[k] : E[k] != null ? E[k] : '';
    if (vars) v = v.replace(/\{(\w+)\}/g, (_, n) => (vars[n] != null ? vars[n] : ''));
    return v;
  };
  async function paintStatic() {
    await ensureText(lang()); // the language may have changed while text was loading
    $$('[data-rt]').forEach((el) => { el.textContent = r(el.dataset.rt, el.dataset.price ? { price: el.dataset.price } : null); });
    const buy = $('#rep-buy'); if (buy) buy.textContent = r('btn_buy', { price: money(product) });
    paintPrices();
    // Products that need the v2 report text are hidden in languages that don't have it yet
    const avail = ReportText.productsFor(lang());
    if (focus && !avail.includes(focus)) focus = ''; // asked-for report not in this language: show the rest
    $$('.prod').forEach((el) => { el.hidden = !avail.includes(el.dataset.product) || (focus && el.dataset.product !== focus); });
    if (!avail.includes(product)) pickProduct('complete');
    partnerBox();
  }

  // A stable key for one person's birth data: payment unlocks only this chart
  const chartKey = (i) => [i.y, i.m, i.d, i.hh, i.mm, i.lat.toFixed(2), i.lon.toFixed(2)].join('-');

  function readForm() {
    const inp = RV.readBirth('r');
    const err = $('#rep-error');
    if (!inp) { err.textContent = RV.t('error_fill'); err.hidden = false; return null; }
    err.hidden = true;
    return inp;
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function validPhone(v) { return /^\+?[0-9][0-9 ()-]{6,18}$/.test(v) && v.replace(/\D/g, '').length >= 7; }

  function analyse(inp, gender) {
    const c = Astro.computeChart(inp);
    const f = Report.analyse(c, { now: new Date(), gender });
    ReportPlus.extras(c, inp, f, { birthdays: 3, tara: 60 });
    return f;
  }
  // p2 = { inp, gender, name } for the couple report: the key covers both people
  function compute(inp, gender, name, p2) {
    const f = analyse(inp, gender);
    const out = { inp, f, key: chartKey(inp), meta: { name, dateStr: inp.dateStr, place: inp.place.name, now: new Date() } };
    if (p2) {
      ReportPlus.couple(f, analyse(p2.inp, p2.gender), gender);
      out.key += '+' + chartKey(p2.inp);
      out.p2 = p2;
      out.meta.other = { name: p2.name, dateStr: p2.inp.dateStr, place: p2.inp.place.name };
    }
    return out;
  }
  const otherGender = (g) => (g === 'f' ? 'm' : 'f');
  function readPartner() {
    const inp = RV.readBirth('r2');
    if (!inp) { const err = $('#rep-error'); err.textContent = r('err_partner'); err.hidden = false; return null; }
    return { inp, gender: otherGender($('#r-gender').value), name: $('#r2-name').value.trim() };
  }
  function partnerBox() {
    const box = $('#rep-partner'); if (box) box.hidden = !needTwo(product);
    const mb = $('#rep-muh'); if (mb) mb.hidden = !PROD(product).muh;
    const bn = $('#rep-baby-note'); if (bn) bn.hidden = !PROD(product).baby;
  }
  // A paid Full Life Pack also opens the three single reports it contains
  const covers = (bought, want) => bought === want || (bought === 'complete' && ['birth', 'career', 'marriage'].includes(want));

  // ---------- Review after delivery (only buyers: the server checks the unlock token) ----------
  const MORE = { en: 'Show all reports', ta: 'எல்லா அறிக்கைகளையும் காட்டு', te: 'అన్ని నివేదికలు చూపించు', hi: 'सभी रिपोर्ट दिखाएं', kn: 'ಎಲ್ಲಾ ವರದಿಗಳನ್ನು ತೋರಿಸಿ', ml: 'എല്ലാ റിപ്പോർട്ടുകളും കാണിക്കുക' };
  const RV_TXT = {
    en: ['How was this report?', 'Your rating', 'Your review (what helped, what did not)', 'Name to show (optional; leave empty for "Anonymous")', 'I agree that RasiVani may publish this review on rasivani.com.', 'Send review', 'Thank you! We read every review. It appears on the reviews page after a check, good or bad.', 'Could not send. Please try again.'],
    ta: ['இந்த அறிக்கை எப்படி இருந்தது?', 'உங்கள் மதிப்பீடு', 'உங்கள் கருத்து (எது உதவியது, எது உதவவில்லை)', 'காட்ட வேண்டிய பெயர் (விருப்பம்; காலியாக விட்டால் "பெயர் இல்லை")', 'இந்தக் கருத்தை rasivani.com-ல் வெளியிட RasiVani-க்கு ஒப்புதல் தருகிறேன்.', 'கருத்தை அனுப்பு', 'நன்றி! ஒவ்வொரு கருத்தையும் படிக்கிறோம். சரிபார்த்த பின், நல்லதோ குறையோ, கருத்துப் பக்கத்தில் வரும்.', 'அனுப்ப முடியவில்லை. மீண்டும் முயலுங்கள்.'],
    te: ['ఈ నివేదిక ఎలా ఉంది?', 'మీ రేటింగ్', 'మీ అభిప్రాయం (ఏది ఉపయోగపడింది, ఏది కాదు)', 'చూపించాల్సిన పేరు (ఐచ్ఛికం; ఖాళీగా ఉంటే "అనామకం")', 'ఈ అభిప్రాయాన్ని rasivani.com లో ప్రచురించడానికి RasiVani కి అనుమతిస్తున్నాను.', 'పంపండి', 'ధన్యవాదాలు! ప్రతి అభిప్రాయం చదువుతాం. తనిఖీ తర్వాత, మంచిదైనా లోపమైనా, సమీక్షల పేజీలో కనిపిస్తుంది.', 'పంపలేకపోయాం. మళ్లీ ప్రయత్నించండి.'],
    hi: ['यह रिपोर्ट कैसी लगी?', 'आपकी रेटिंग', 'आपकी राय (क्या काम आया, क्या नहीं)', 'दिखाने के लिए नाम (वैकल्पिक; खाली छोड़ें तो "अनाम")', 'मैं सहमत हूँ कि RasiVani यह समीक्षा rasivani.com पर प्रकाशित कर सकता है।', 'समीक्षा भेजें', 'धन्यवाद! हम हर समीक्षा पढ़ते हैं। जांच के बाद, अच्छी हो या कमी बताती हो, समीक्षा पेज पर दिखेगी।', 'भेज नहीं पाए। फिर कोशिश करें।']
  };
  const rvt = (i) => (RV_TXT[lang()] || RV_TXT.en)[i];
  function reviewBox() {
    if (!current || !current.token || current.sample) return '';
    const stars = [5, 4, 3, 2, 1].map((n) => `<input type="radio" name="rv-rating" id="rv-r${n}" value="${n}"><label for="rv-r${n}" title="${n}">★</label>`).join('');
    return `<form class="rv-form panel" id="rv-form" novalidate><h2 class="h3">${esc(rvt(0))}</h2>
      <fieldset class="rv-stars"><legend>${esc(rvt(1))}</legend>${stars}</fieldset>
      <div class="field"><label for="rv-body">${esc(rvt(2))}</label><textarea id="rv-body" rows="4" maxlength="1000"></textarea></div>
      <div class="field"><label for="rv-name">${esc(rvt(3))}</label><input id="rv-name" maxlength="40" autocomplete="off"></div>
      <label class="rep-consent"><input id="rv-consent" type="checkbox"> <span>${esc(rvt(4))}</span></label>
      <button type="submit" class="btn">${esc(rvt(5))}</button><p class="status" id="rv-status" role="status"></p></form>`;
  }
  function wireReview() {
    const f = $('#rv-form'); if (!f) return;
    const opened = Date.now();
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rating = +((f.querySelector('input[name="rv-rating"]:checked') || {}).value || 0);
      const body = $('#rv-body').value.trim();
      if (!rating || body.length < 10) { $('#rv-status').textContent = '★ + 10'; return; }
      try {
        const res = await fetch('/api/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
          payment_id: current.pid, product: current.product, key: current.key, token: current.token, rating, body,
          name: $('#rv-name').value.trim(), consent: $('#rv-consent').checked, lang: lang(), t: Date.now() - opened }) });
        if (!res.ok) throw new Error(res.status);
        f.innerHTML = `<p>${esc(rvt(6))}</p>`;
        if (window.rvTrack) window.rvTrack('feedback_submitted', { product: current.product, method: 'review' });
      } catch (err) { $('#rv-status').textContent = rvt(7); }
    });
  }

  // ---------- Sample reports (?sample=<report>): the full report for a FICTIONAL person, clearly labelled ----------
  const SAMPLE_TXT = {
    en: ['Sample report', 'This is a sample for a fictional person ({who}), not a real customer. Your own report is worked out from your birth details.', 'Get my own report · {price} →'],
    ta: ['மாதிரி அறிக்கை', 'இது கற்பனை நபருக்கான ({who}) மாதிரி மட்டுமே, உண்மையான வாடிக்கையாளர் அல்ல. உங்கள் அறிக்கை உங்கள் பிறந்த விவரங்களிலிருந்து கணக்கிடப்படும்.', 'எனக்கான அறிக்கை · {price} →'],
    te: ['నమూనా నివేదిక', 'ఇది ఒక కల్పిత వ్యక్తి ({who}) కోసం నమూనా మాత్రమే, నిజమైన కస్టమర్ కాదు. మీ నివేదిక మీ జనన వివరాల నుంచి లెక్కిస్తారు.', 'నా సొంత నివేదిక · {price} →'],
    hi: ['नमूना रिपोर्ट', 'यह एक काल्पनिक व्यक्ति ({who}) का नमूना है, असली ग्राहक नहीं। आपकी रिपोर्ट आपके जन्म विवरण से बनेगी।', 'मेरी अपनी रिपोर्ट · {price} →']
  };
  const SAMPLE_PEOPLE = {
    main: { name: 'Kavya', g: 'f', y: 1995, m: 8, d: 14, hh: 6, mm: 30, place: { name: 'Chennai', lat: 13.0827, lon: 80.2707, tz: 5.5 } },
    partner: { name: 'Arun', g: 'm', y: 1992, m: 3, d: 3, hh: 9, mm: 15, place: { name: 'Madurai', lat: 9.9252, lon: 78.1198, tz: 5.5 } },
    baby: { name: 'Baby', g: 'f', y: 2026, m: 12, d: 2, hh: 7, mm: 10, place: { name: 'Chennai', lat: 13.0827, lon: 80.2707, tz: 5.5 } }
  };
  const pad2 = (n) => String(n).padStart(2, '0');
  const sampleInp = (p) => ({ y: p.y, m: p.m, d: p.d, hh: p.hh, mm: p.mm, tz: p.place.tz, lat: p.place.lat, lon: p.place.lon, place: Object.assign({}, p.place), dateStr: `${p.y}-${pad2(p.m)}-${pad2(p.d)} ${pad2(p.hh)}:${pad2(p.mm)}` });
  const st = (i, vars) => { let v = (SAMPLE_TXT[lang()] || SAMPLE_TXT.en)[i]; if (vars) v = v.replace(/\{(\w+)\}/g, (_, n) => vars[n]); return v; };
  function sampleBar() {
    return `<div class="sample-bar" role="note"><p><strong>${esc(st(0))}</strong> · ${esc(st(1, { who: current.meta.name + (current.meta.other ? ' & ' + current.meta.other.name : '') }))}</p>
      <p><a class="btn" href="reports?report=${encodeURIComponent(current.product)}&lang=${lang()}&from=sample" data-sample-cta>${esc(st(2, { price: money(current.product) }))}</a></p></div>`;
  }
  async function openSample(k) {
    await ensureText(lang()); await ensureData(k);
    const P = PROD(k).baby ? SAMPLE_PEOPLE.baby : SAMPLE_PEOPLE.main;
    const two = !!PROD(k).two;
    const p2 = two ? { inp: sampleInp(SAMPLE_PEOPLE.partner), gender: SAMPLE_PEOPLE.partner.g, name: SAMPLE_PEOPLE.partner.name } : null;
    current = Object.assign(compute(sampleInp(P), P.g, P.name, p2), { product: k, unlocked: true, sample: true, gender: P.g });
    current.evPlace = Object.assign({}, P.place);
    await paint();
    $('#rep-result').classList.add('is-sample');
    $('#rep-result').scrollIntoView({ block: 'start' });
    track('sample_view', k);
  }

  async function paint() {
    if (!current) return;
    await ensureText(lang());
    await ensureData(current.product);
    if (PROD(current.product).muh && !current.f.muh) planMuh(current);
    const out = $('#rep-result');
    const unlocked = current.unlocked;
    const html = ReportText.render(current.f, current.meta, lang(), current.product, !unlocked);
    const payBox = unlocked ? '' : `<div class="pay-box">
        <p class="pay-head"><strong>${esc(r('preview_head'))}</strong> · ${esc(r('preview_note'))}</p>
        <button type="button" class="btn" id="rep-buy">${esc(r('btn_buy', { price: money(current.product) }))}</button>
        <p class="note">${esc(r('pay_note'))}</p><p class="note"><strong>${esc(r('norefund_note'))}</strong></p><p class="note">${esc(r('delivery_note'))} <a href="refund.html" data-keep-lang>${esc(r('refund_link'))}</a></p>
        <p class="status" id="rep-status" role="status"></p>
      </div>`;
    const actions = current.sample ? sampleBar() : unlocked ? `<div class="actions"><button type="button" class="btn" id="rep-pdf">${esc(r('btn_pdf'))}</button><button type="button" class="btn-secondary" id="rep-mail">${esc(r('btn_email'))}</button></div>
      <p class="status" id="rep-status" role="status">${current.statusMsg ? esc(current.statusMsg) : ''}</p>
      <p class="note">${esc(r('payment_id'))}: <code>${esc(current.pid)}</code></p>` : '';
    out.innerHTML = (unlocked ? actions : payBox) + html + (unlocked ? reviewBox() : payBox.replace(/id="rep-(buy|status)"/g, 'data-dup="$1"'));
    if (unlocked) wireReview();
    out.hidden = false;
    const buy = $('#rep-buy'); if (buy) buy.addEventListener('click', startPay);
    $$('[data-dup="buy"]', out).forEach((b) => b.addEventListener('click', startPay));
    const pdf = $('#rep-pdf'); if (pdf) pdf.addEventListener('click', () => makePdf().then(download).catch(() => window.print()));
    const mail = $('#rep-mail'); if (mail) mail.addEventListener('click', () => sendEmail(true));
  }
  const status = (msg, bad) => { $$('#rep-status, [data-dup="status"]').forEach((el) => { el.textContent = msg; el.classList.toggle('is-bad', !!bad); }); if (current) current.statusMsg = msg; };

  async function preview(e) {
    if (e) e.preventDefault();
    const inp = readForm(); if (!inp) return;
    const p2 = needTwo(product) ? readPartner() : null;
    if (needTwo(product) && !p2) return;
    const email = $('#r-email').value.trim();
    const gender = $('#r-gender').value;
    current = Object.assign(compute(inp, gender, $('#r-name').value.trim(), p2), { product, email, gender, unlocked: false });
    // Already bought this one on this device? Open it straight away.
    const prev = (store.get('rv-reports') || []).find((x) => x.key === current.key && covers(x.product, product));
    if (prev) Object.assign(current, { unlocked: true, pid: prev.pid, token: prev.token, product: prev.product, email: prev.email || email });
    await paint();
    if (!current.unlocked) track('view_item', product);
    $('#rep-result').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- Payment ----------
  async function api(path, body) {
    const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    let data = null; try { data = await res.json(); } catch (e) { /* not json */ }
    if (!res.ok) { const err = new Error((data && data.error) || res.status); err.code = data && data.error; throw err; }
    return data;
  }
  async function startPay() {
    if (!current) return;
    const email = $('#r-email').value.trim();
    if (!validEmail(email)) { status(r('err_email'), true); $('#r-email').focus(); return; }
    const phone = $('#r-phone') ? $('#r-phone').value.trim() : '';
    if (phone && !validPhone(phone)) { status(r('err_phone'), true); $('#r-phone').focus(); return; }
    current.email = email;
    track('begin_checkout', current.product);
    status(r('paying'));
    let order;
    try {
      order = await api('/api/order', { product: current.product, key: current.key, lang: lang(), email, name: current.meta.name,
        phone, news: !!($('#r-consent') && $('#r-consent').checked), tz: current.inp.tz, gender: current.gender || '',
        place: current.meta.place || '', name2: (current.p2 && current.p2.name) || '', place2: (current.meta.other && current.meta.other.place) || '' });
      await loadScript('https://checkout.razorpay.com/v1/checkout.js');
    } catch (e) { status(r('pay_unavailable'), true); track('payment_failed', current.product, { method: 'unavailable' }); return; }
    current.order = { amount: order.amount, currency: order.currency || 'INR' };
    const rzp = new window.Razorpay({
      key: order.key_id, order_id: order.order_id, amount: order.amount, currency: order.currency || 'INR',
      name: 'RasiVani', description: r('title_' + current.product), image: new URL('icons/icon-192.png', location.href).href,
      prefill: Object.assign({ email, name: current.meta.name || '' }, phone ? { contact: phone } : {}), theme: { color: '#2a1a5e' },
      handler: (resp) => confirm({ order_id: resp.razorpay_order_id, payment_id: resp.razorpay_payment_id, signature: resp.razorpay_signature }),
      modal: { ondismiss: () => status('') }
    });
    rzp.on('payment.failed', () => { status(r('pay_fail'), true); track('payment_failed', current.product, { method: 'razorpay' }); });
    rzp.open();
  }
  async function confirm(p) {
    status('…');
    try {
      const v = await api('/api/verify', Object.assign({ product: current.product, key: current.key }, p));
      const o = current.order;
      unlock(v);
      // transaction_id is a fresh random id (stops GA double counting); the real payment id never goes to analytics
      track('purchase', v.product || current.product, Object.assign({ transaction_id: 'rv' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) }, o && o.amount ? { value: o.amount / 100, currency: o.currency } : {}));
      status(r('paid_ok', { email: current.email }));
      sendEmail(false);
    } catch (e) { status(r('recover_fail') + ' ' + r('payment_id') + ': ' + p.payment_id, true); }
  }
  function unlock(v) {
    Object.assign(current, { unlocked: true, pid: v.payment_id, token: v.token, product: v.product, email: v.email || current.email });
    const list = (store.get('rv-reports') || []).filter((x) => x.pid !== v.payment_id);
    list.unshift({ pid: v.payment_id, token: v.token, product: v.product, key: current.key, email: current.email, name: current.meta.name, date: current.inp.dateStr, place: current.meta.place, gender: current.gender, inp: current.inp, p2: current.p2 || null, evPlace: current.evPlace || null });
    store.set('rv-reports', list.slice(0, 20));
    paint(); paintSaved();
  }
  // Rebuild one person's birth input from a paid chart key "y-m-d-hh-mm-lat-lon"
  function inpFromKey(k, tz, placeName) {
    const m = /^(-?\d{4})-(\d{1,2})-(\d{1,2})-(\d{1,2})-(\d{1,2})-(-?[\d.]+)-(-?[\d.]+)$/.exec(k || '');
    if (!m) return null;
    const [y, mo, d, hh, mm, lat, lon] = m.slice(1).map(Number);
    if (tz === '' || tz == null || isNaN(+tz)) tz = (lat > 6 && lat < 37.5 && lon > 68 && lon < 97.5) ? 5.5 : Math.round(lon / 15 * 2) / 2;
    const p2 = (n) => String(n).padStart(2, '0');
    const name = placeName || `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
    return { y, m: mo, d, hh, mm, tz: +tz, lat, lon, place: { name, lat, lon, tz: +tz }, dateStr: `${y}-${p2(mo)}-${p2(d)} ${p2(hh)}:${p2(mm)}` };
  }
  // Open a paid report from what the server returned (verify by payment ID, or the email sign-in list)
  function openPaid(v) {
    const [k1, k2] = String(v.key || '').split('+');
    const inp = inpFromKey(k1, v.tz, v.place);
    if (!inp) throw new Error('bad key');
    const gender = v.gender || $('#r-gender').value;
    const p2 = k2 ? { inp: inpFromKey(k2, v.tz, v.place2), gender: otherGender(gender), name: v.name2 || '' } : null;
    current = Object.assign(compute(inp, gender, v.name || '', p2), { product: v.product, email: v.email, gender, unlocked: false });
    unlock(v);
    $('#rep-result').scrollIntoView({ block: 'start' });
  }
  async function recover(e) {
    e.preventDefault();
    const pid = $('#rec-id').value.trim();
    if (!/^pay_[A-Za-z0-9]{6,}$/.test(pid)) { $('#rec-msg').textContent = r('recover_fail'); return; }
    $('#rec-msg').textContent = '…';
    try {
      // Birth details are not needed: the payment carries the chart it was bought for
      const v = await api('/api/verify', { payment_id: pid });
      $('#rec-msg').textContent = '';
      openPaid(v);
    } catch (err) { $('#rec-msg').textContent = r('recover_fail'); }
  }
  // Email sign-in: a 6-digit code to the email used to pay, then a list of that buyer's reports
  let otpReports = [];
  const otpEmail = () => $('#otp-email').value.trim().toLowerCase();
  async function otpSend(e) {
    e.preventDefault();
    const msg = $('#otp-msg');
    if (!validEmail(otpEmail())) { msg.textContent = r('err_email'); return; }
    msg.textContent = '…';
    try {
      await api('/api/otp/send', { email: otpEmail(), lang: lang() });
      msg.textContent = r('otp_sent');
      $('#otp-step2').hidden = false; $('#otp-code').focus();
    } catch (err) { msg.textContent = err.code === 'wait' ? r('otp_wait') : r('pay_unavailable'); }
  }
  async function otpCheck() {
    const msg = $('#otp-msg'), code = $('#otp-code').value.replace(/\D/g, '');
    if (code.length !== 6) { msg.textContent = r('otp_bad'); return; }
    msg.textContent = '…';
    try {
      const v = await api('/api/otp/check', { email: otpEmail(), code });
      otpReports = v.reports || [];
      msg.textContent = otpReports.length ? r('otp_list') : r('otp_none');
      const ul = $('#otp-list');
      ul.innerHTML = otpReports.map((x, i) => `<li><button type="button" class="link-btn" data-otp="${i}">${esc(r('title_' + x.product))} · ${esc(x.name || '–')} · ${esc(String(x.date || '').slice(0, 10))}</button></li>`).join('');
      ul.hidden = !otpReports.length;
      $('#otp-step2').hidden = true;
    } catch (err) { msg.textContent = err.code === 'wait' ? r('otp_wait') : r('otp_bad'); }
  }

  // ---------- PDF: render the report on white A4 pages, then write a small image PDF ----------
  async function makePdf() {
    status(r('making_pdf'));
    if (!window.html2canvas) await loadScript('js/vendor/html2canvas.min.js');
    const W = 794, H = Math.round(W * 841.89 / 595.28), SCALE = 2, MARGIN = 56;
    const sheet = document.createElement('div');
    sheet.className = 'pdf-sheet';
    sheet.setAttribute('lang', lang());
    sheet.style.width = W + 'px';
    sheet.innerHTML = $('#rep-result .report').outerHTML;
    document.body.appendChild(sheet);
    try {
      await (document.fonts && document.fonts.ready);
      const canvas = await window.html2canvas(sheet, { backgroundColor: '#ffffff', scale: SCALE, width: W, windowWidth: W });
      const pageH = (H - MARGIN * 2) * SCALE, ctx = canvas.getContext('2d');
      // Cut between lines: move each cut up to the nearest all-white pixel row
      const cuts = [0];
      while (canvas.height - cuts[cuts.length - 1] > pageH) {
        let y = cuts[cuts.length - 1] + pageH;
        const row = ctx.getImageData(0, y - 240, canvas.width, 240).data;
        for (let k = 239; k >= 0; k--) {
          let blank = true;
          for (let x = 0; x < canvas.width * 4; x += 16) { if (row[k * canvas.width * 4 + x] < 245) { blank = false; break; } }
          if (blank) { y = y - 240 + k; break; }
        }
        cuts.push(y);
      }
      cuts.push(canvas.height);
      const pages = [];
      for (let i = 0; i < cuts.length - 1; i++) {
        const pg = document.createElement('canvas'); pg.width = W * SCALE; pg.height = H * SCALE;
        const g = pg.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, pg.width, pg.height);
        g.drawImage(canvas, 0, cuts[i], canvas.width, cuts[i + 1] - cuts[i], 0, MARGIN * SCALE, canvas.width, cuts[i + 1] - cuts[i]);
        g.fillStyle = '#8a7f99'; g.font = `${11 * SCALE}px system-ui, sans-serif`;
        g.fillText(`RasiVani · rasivani.com · ${current.pid || ''}`, MARGIN * SCALE, (H - 24) * SCALE);
        const pn = `${i + 1} / ${cuts.length - 1}`; g.fillText(pn, (W - MARGIN) * SCALE - g.measureText(pn).width, (H - 24) * SCALE);
        const blob = await new Promise((res) => pg.toBlob(res, 'image/jpeg', 0.82));
        pages.push({ data: new Uint8Array(await blob.arrayBuffer()), w: pg.width, h: pg.height });
      }
      status(current.statusMsg === r('making_pdf') ? '' : current.statusMsg || '');
      return imagePdf(pages);
    } finally { sheet.remove(); }
  }
  function imagePdf(pages) {
    const enc = new TextEncoder(), parts = [], offsets = [];
    let len = 0;
    const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, body) => { offsets[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
    const PW = 595.28, PH = 841.89, n = pages.length;
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`));
    pages.forEach((p, i) => {
      const pg = 3 + i * 3, ct = pg + 1, im = pg + 2;
      obj(pg, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im${i} ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
      const draw = `q ${PW} 0 0 ${PH} 0 0 cm /Im${i} Do Q`;
      obj(ct, () => push(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`));
      obj(im, () => { push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.data.length} >>\nstream\n`); push(p.data); push('\nendstream'); });
    });
    const total = 3 + n * 3, xref = len;
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  const fileName = () => `RasiVani-${current.product}-${(current.meta.name || 'report').replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 30)}.pdf`;
  function download(blob) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName();
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  async function sendEmail(manual) {
    if (!current || !current.unlocked) return;
    const email = current.email || $('#r-email').value.trim();
    if (!validEmail(email)) { status(r('err_email'), true); return; }
    let blob;
    try { blob = await makePdf(); } catch (e) { status(r('email_fail', { support: SUPPORT, id: current.pid }), true); return; }
    if (!manual) download(blob);
    status(r('email_sending'));
    try {
      const buf = new Uint8Array(await blob.arrayBuffer());
      let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
      await api('/api/email', { payment_id: current.pid, product: current.product, key: current.key, token: current.token, email, lang: lang(),
        name: current.meta.name, title: r('title_' + current.product), filename: fileName(), pdf: btoa(bin) });
      status(r('email_sent', { email }));
    } catch (e) { status(r('email_fail', { support: SUPPORT, id: current.pid }), true); }
  }

  // ---------- Saved reports on this device ----------
  function paintSaved() {
    const box = $('#rep-saved'), list = store.get('rv-reports') || [];
    if (!box) return;
    box.hidden = !list.length;
    box.querySelector('ul').innerHTML = list.map((x, i) => `<li><button type="button" class="link-btn" data-open="${i}">${esc(r('title_' + x.product))} · ${esc(x.name || '–')}${x.p2 ? ' & ' + esc(x.p2.name || '–') : ''} · ${esc(x.date)}</button></li>`).join('');
  }
  function openSaved(i) {
    const x = (store.get('rv-reports') || [])[i]; if (!x) return;
    current = Object.assign(compute(Object.assign({}, x.inp, { place: { name: x.place } }), x.gender, x.name, x.p2 || null), { product: x.product, unlocked: true, pid: x.pid, token: x.token, email: x.email, gender: x.gender, evPlace: x.evPlace || null });
    paint().then(() => $('#rep-result').scrollIntoView({ block: 'start' }));
  }

  function pickProduct(p) {
    product = p;
    $$('.prod').forEach((el) => el.setAttribute('aria-checked', String(el.dataset.product === p)));
    partnerBox();
    // Switching between one-person and two-person reports needs the form again
    if (current && !current.unlocked) {
      if (needTwo(p) !== !!current.p2) { current = null; $('#rep-result').hidden = true; } else { current.product = p; paint(); }
    }
  }

  window.initReports = function (api) {
    RV = api;
    // Play Store app: digital goods must use Play billing, so the paid section is hidden in the app
    if (document.documentElement.classList.contains('in-app')) { $('#rep-app').hidden = false; $('#rep-main').hidden = true; return; }
    $('#rep-place').innerHTML = RV.placeField('r');
    RV.wirePlace('r');
    if ($('#rep-place2')) { $('#rep-place2').innerHTML = RV.placeField('r2'); RV.wirePlace('r2'); }
    if ($('#rep-place3')) {
      $('#rep-place3').innerHTML = RV.placeField('r3');
      const lb = $('label[for="r3-place"]'); lb.removeAttribute('data-i18n'); lb.dataset.rt = 'muh_place_label';
      RV.wirePlace('r3');
    }
    if ($('#r-two')) $('#r-two').addEventListener('change', () => pickProduct(product));
    const qp = new URLSearchParams(location.search).get('report');
    $$('.prod').forEach((el) => el.addEventListener('click', () => { pickProduct(el.dataset.product); track('select_item', el.dataset.product); }));
    pickProduct(ReportText.PRODUCTS[qp] ? qp : 'complete');
    // Came from a page that suggested one report (?report=…): show only that one; the rest stay one tap away
    if (ReportText.PRODUCTS[qp] && $('.prods')) {
      const grid = $('.prods'); grid.classList.add('prods-focus');
      focus = qp; $$('.prod', grid).forEach((el) => { if (el.dataset.product !== qp) el.hidden = true; });
      const more = document.createElement('button'); more.type = 'button'; more.className = 'btn-secondary prods-more';
      more.textContent = MORE[lang()] || MORE.en;
      more.addEventListener('click', () => { focus = ''; grid.classList.remove('prods-focus'); more.remove(); paintStatic(); });
      grid.after(more);
    }
    ensureText(lang()).then(paintStatic);
    const sp = new URLSearchParams(location.search).get('sample');
    if (ReportText.PRODUCTS[sp]) { pickProduct(sp); openSample(sp).catch(() => {}); }
    $('#rep-form').addEventListener('submit', preview);
    $('#rec-form').addEventListener('submit', recover);
    if ($('#otp-form')) {
      $('#otp-form').addEventListener('submit', otpSend);
      $('#otp-check').addEventListener('click', otpCheck);
      $('#otp-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); otpCheck(); } });
      $('#otp-list').addEventListener('click', (e) => { const b = e.target.closest('[data-otp]'); if (b) try { openPaid(otpReports[+b.dataset.otp]); } catch (err) { /* bad row */ } });
    }
    $('#rep-saved').addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) openSaved(+b.dataset.open); });
    const lastEmail = store.get('rv-email'); if (lastEmail) $('#r-email').value = lastEmail;
    const lastPhone = store.get('rv-phone'); if (lastPhone && $('#r-phone')) $('#r-phone').value = lastPhone;
    if ($('#r-phone')) $('#r-phone').addEventListener('change', (e) => store.set('rv-phone', e.target.value.trim()));
    $('#r-email').addEventListener('change', (e) => store.set('rv-email', e.target.value.trim()));
    RV.onLang(async () => { await ensureText(lang()); paintStatic(); paintSaved(); if (current) paint(); });
  };
})();
