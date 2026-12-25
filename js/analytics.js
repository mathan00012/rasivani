/* RasiVani: Google Analytics 4, switched on by SITE.gaId in tools/build.mjs (the build puts this script on every page
   with data-ga="G-..."). What it sends, on purpose:
   - page views with the page address only: query strings and #hashes are cut, except ?lang, ?report and utm_* tags,
     because the friendship, FLAMES and share pages carry names in the address and the chart page keeps birth data in the hash;
   - a few named events (report_link_click, select_item, view_item, begin_checkout, purchase, payment_failed) whose
     parameters pass through an allow-list: product key, price, currency, page language. Never names, birth details,
     places, emails or phone numbers.
   Consent: visitors in the EEA, UK and Switzerland start with analytics storage denied (Google Consent Mode v2; GA then
   sends only cookieless pings) and see a small Accept / Decline bar. Elsewhere analytics is on and ad signals stay off.
   A browser that sends Global Privacy Control or Do Not Track is treated as "declined" everywhere. */
(function () {
  'use strict';
  var me = document.currentScript;
  var id = me && me.getAttribute('data-ga');
  if (!id || !/^G-[A-Z0-9]{4,16}$/.test(id)) return;
  // Count only the live site, not local previews, Playwright card drawing or the Cloudflare preview addresses.
  if (!/(^|\.)rasivani\.com$/.test(location.hostname)) { window.rvTrack = function () {}; return; }

  // "Don't count me": the owner's own browsers. Opening any page with ?dont-count-me (or the post maker, share.html,
  // which only the owner uses) marks this browser; ?count-me undoes it. Nothing at all is sent from a marked browser.
  try {
    var qs = new URLSearchParams(location.search);
    if (qs.has('dont-count-me') || /^\/share(\.html)?$/.test(location.pathname)) localStorage.setItem('rv-nocount', '1');
    if (qs.has('count-me')) localStorage.removeItem('rv-nocount');
    if (localStorage.getItem('rv-nocount') === '1') {
      window.rvTrack = function () {};
      if (qs.has('dont-count-me') || qs.has('count-me')) {
        var note = function () {
          var d = document.createElement('p'); d.setAttribute('role', 'status');
          d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;padding:12px 14px;background:#2b8a3e;color:#fff;border-radius:10px;font:15px/1.4 system-ui,sans-serif';
          d.textContent = 'Done: Google Analytics will not count this browser. Open this link once in every browser you use.';
          document.body.appendChild(d);
        };
        if (document.body) note(); else document.addEventListener('DOMContentLoaded', note);
      }
      return;
    }
  } catch (e) { /* storage blocked: count as normal */ }

  var KEY = 'rv-consent';
  var store = {
    get: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } }
  };
  var EU = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL',
    'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];
  var optOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  var ADS_OFF = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  gtag('consent', 'default', Object.assign({ analytics_storage: 'denied', region: EU, wait_for_update: 500 }, ADS_OFF));
  gtag('consent', 'default', Object.assign({ analytics_storage: optOut ? 'denied' : 'granted' }, ADS_OFF));
  var saved = store.get();
  if (saved === 'granted' || saved === 'denied') gtag('consent', 'update', { analytics_storage: optOut ? 'denied' : saved });

  // The page address without personal data
  var KEEP = /^(lang|report|utm_(source|medium|campaign|term|content))$/;
  function cleanUrl() {
    var u = new URL(location.href), q = new URLSearchParams();
    u.searchParams.forEach(function (v, k) { if (KEEP.test(k)) q.set(k, v.slice(0, 60)); });
    var s = q.toString();
    return u.origin + u.pathname + (s ? '?' + s : '');
  }
  function cleanRef() {
    if (!document.referrer) return '';
    try { var r = new URL(document.referrer); return r.origin + r.pathname; } catch (e) { return ''; }
  }
  var lang = document.documentElement.getAttribute('lang') || 'en';
  gtag('js', new Date());
  gtag('config', id, {
    page_location: cleanUrl(), page_referrer: cleanRef(), page_lang: lang,
    allow_google_signals: false, allow_ad_personalization_signals: false
  });
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);

  // ---------- Events ----------
  // Only these parameters ever leave the page; everything else a caller passes is dropped.
  var ALLOW = { product: 1, value: 1, currency: 1, transaction_id: 1, link_page: 1, item_list_name: 1, method: 1 };
  window.rvTrack = function (name, params) {
    if (!/^[a-z_]{3,40}$/.test(name)) return;
    var out = { page_lang: lang, page_location: cleanUrl() };
    Object.keys(params || {}).forEach(function (k) {
      var v = params[k];
      if (ALLOW[k] && (typeof v === 'number' || (typeof v === 'string' && v.length <= 40))) out[k] = v;
    });
    if (out.product) out.items = [{ item_id: out.product, item_name: out.product, price: out.value, quantity: 1 }];
    gtag('event', name, out);
  };
  // Which pages send people to the paid reports: every click on a link to /reports, from anywhere on the site
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var u; try { u = new URL(a.getAttribute('href'), document.baseURI); } catch (err) { return; }
    if (u.origin !== location.origin || !/^\/(?:[a-z]{2}\/)?reports\/?$/.test(u.pathname)) return;
    window.rvTrack('report_link_click', { product: u.searchParams.get('report') || '', link_page: location.pathname.slice(0, 40) });
  }, true);

  // ---------- Consent bar (EEA / UK / Switzerland only, judged by the device time zone) ----------
  var TEXT = {
    en: ['We use Google Analytics to count visits. No names or birth details are sent.', 'Accept', 'Decline', 'Privacy'],
    ta: ['வருகைகளை எண்ண Google Analytics பயன்படுத்துகிறோம். பெயர், பிறப்பு விவரம் எதுவும் அனுப்பப்படாது.', 'ஏற்கிறேன்', 'வேண்டாம்', 'தனியுரிமை'],
    te: ['సందర్శనలను లెక్కించడానికి Google Analytics వాడుతున్నాం. పేర్లు, జనన వివరాలు పంపబడవు.', 'అంగీకరిస్తున్నాను', 'వద్దు', 'గోప్యత'],
    hi: ['विज़िट गिनने के लिए हम Google Analytics का उपयोग करते हैं। नाम या जन्म विवरण नहीं भेजे जाते।', 'स्वीकार', 'अस्वीकार', 'गोपनीयता'],
    kn: ['ಭೇಟಿಗಳನ್ನು ಎಣಿಸಲು Google Analytics ಬಳಸುತ್ತೇವೆ. ಹೆಸರು, ಜನ್ಮ ವಿವರಗಳನ್ನು ಕಳುಹಿಸುವುದಿಲ್ಲ.', 'ಒಪ್ಪುತ್ತೇನೆ', 'ಬೇಡ', 'ಗೌಪ್ಯತೆ'],
    ml: ['സന്ദർശനങ്ങൾ എണ്ണാൻ Google Analytics ഉപയോഗിക്കുന്നു. പേരോ ജനന വിവരങ്ങളോ അയയ്ക്കില്ല.', 'സമ്മതം', 'വേണ്ട', 'സ്വകാര്യത']
  };
  function inEurope() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      return /^Europe\//.test(tz) && !/^Europe\/(Moscow|Kirov|Volgograd|Samara|Ulyanovsk|Saratov|Astrakhan|Kaliningrad|Minsk|Istanbul|Simferopol|Kiev|Kyiv|Chisinau|Belgrade|Sarajevo|Skopje|Podgorica|Tirane)$/.test(tz)
        || /^Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)$/.test(tz);
    } catch (e) { return false; }
  }
  function choose(v) {
    store.set(v);
    gtag('consent', 'update', { analytics_storage: optOut ? 'denied' : v });
    var bar = document.getElementById('rv-consent'); if (bar) bar.remove();
  }
  function showBar() {
    if (document.getElementById('rv-consent')) return;
    var t = TEXT[lang] || TEXT.en;
    var bar = document.createElement('div');
    bar.id = 'rv-consent'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', t[3]);
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;padding:12px 14px;'
      + 'background:#2a1a5e;color:#fff;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.25);font:15px/1.4 system-ui,sans-serif;'
      + 'display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center';
    var p = document.createElement('p'); p.style.cssText = 'margin:0;flex:1 1 260px';
    p.textContent = t[0] + ' ';
    var link = document.createElement('a'); link.href = '/privacy#analytics'; link.textContent = t[3]; link.style.color = '#ffd77a';
    p.appendChild(link);
    function btn(label, v, main) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.style.cssText = 'min-height:40px;padding:6px 14px;border-radius:8px;border:1px solid #ffd77a;cursor:pointer;font:inherit;'
        + (main ? 'background:#ffd77a;color:#2a1a5e;font-weight:600' : 'background:transparent;color:#fff');
      b.addEventListener('click', function () { choose(v); });
      return b;
    }
    bar.appendChild(p); bar.appendChild(btn(t[2], 'denied')); bar.appendChild(btn(t[1], 'granted', true));
    document.body.appendChild(bar);
  }
  // The privacy page has a "Change analytics choice" button that calls this.
  window.rvConsent = showBar;
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-consent]')) showBar(); });
  if (!optOut && !saved && inEurope()) {
    if (document.body) showBar(); else document.addEventListener('DOMContentLoaded', showBar);
  }
})();
