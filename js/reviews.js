/* Reviews page: shows genuine, approved buyer reviews from /api/reviews. Text set with textContent only. */
(function () {
  const box = document.getElementById('rv-live');
  const txtEl = document.getElementById('rv-text');
  if (!box || !txtEl) return;
  const T = JSON.parse(txtEl.textContent);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const stars = (n) => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  fetch('/api/reviews?limit=50', { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d || !d.total) return; // keep the honest empty state
      box.textContent = '';
      const head = el('p', 'rv-sum');
      head.append(el('b', null, `${T.avg}: ${d.average} / 5`), document.createTextNode(` · ${d.total} ${T.of}`));
      box.append(head);
      const bars = el('div', 'rv-bars');
      [5, 4, 3, 2, 1].forEach((n) => bars.append(el('div', null, `${n}★ ${d.counts[n] || 0}`)));
      box.append(bars);
      d.reviews.forEach((r) => {
        const a = el('article', 'rv-item');
        a.append(el('p', 'rv-stars-show', stars(r.rating)));
        a.append(el('p', 'rv-body', r.body));
        a.append(el('p', 'muted', `${r.display_name || T.anon} · ${T.names[r.product] || r.product} · ${r.month}`));
        if (r.reply) { const q = el('blockquote', 'rv-reply'); q.append(el('b', null, `${T.reply}: `), document.createTextNode(r.reply)); a.append(q); }
        box.append(a);
      });
    })
    .catch(() => {});
})();
