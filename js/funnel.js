/* RasiVani free-first funnel helpers (cards and boxes are built by tools/funnel.mjs and work without this file):
   - topic chips: counts topic_selected / report_card_view (topic name only), highlights ?topic= from a video link;
   - "Was this useful?" box: sends { page, helpful, note } to /api/feedback. No names, birth details or contact data. */
(function () {
  'use strict';
  const track = (n, p) => { if (window.rvTrack) window.rvTrack(n, p); };
  const hint = new URLSearchParams(location.search).get('topic');
  document.querySelectorAll('.tp').forEach((box) => {
    if (hint) box.querySelectorAll('.tp-chips > label').forEach((l) => {
      const inp = document.getElementById(l.htmlFor); if (inp) l.classList.toggle('tp-hint', inp.value === hint);
    });
    box.addEventListener('change', (e) => {
      const v = e.target && e.target.value; if (!v) return;
      track('topic_selected', { item_list_name: v });
      if (v !== 'none') track('report_card_view', { product: v });
    });
  });
  document.querySelectorAll('.fb').forEach((box) => {
    const page = box.dataset.fb, form = box.querySelector('.fb-more'), thanks = box.querySelector('.fb-thanks');
    let helpful = null;
    const send = (note) => fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page, helpful, note: note || '', lang: document.documentElement.lang, t: Date.now() - start }) }).catch(() => {});
    const start = Date.now();
    box.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
      if (helpful !== null) return;
      helpful = b.dataset.v === '1';
      box.querySelector('.fb-row').hidden = true;
      form.hidden = false; thanks.hidden = false;
      send('');
      track('feedback_submitted', { method: helpful ? 'yes' : 'no' });
    }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const note = form.querySelector('textarea').value.trim().slice(0, 500);
      if (note) send(note);
      form.hidden = true;
    });
  });
})();
