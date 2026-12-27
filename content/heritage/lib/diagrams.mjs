// Our own explainer drawings for the history articles (inline SVG, no photos, labels in each language).
// Colours: stone greys, gold for the part the text talks about, text in currentColor so dark mode works.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fig = (svg, cap, note) => `<figure class="heritage-fig">${svg}<figcaption>${esc(cap)}${note ? ` <small>(${esc(note)})</small>` : ''}</figcaption></figure>`;
// Text; o.wrap = max characters per line (long labels break onto a second line, script-aware: non-Latin glyphs are wider)
const lines = (s, n) => {
  if (!n) return [s];
  const max = /[^\u0000-\u024f\s\d.,≈()/–-]/.test(s) ? Math.round(n * 0.72) : n;
  const out = []; let cur = '';
  for (const w of String(s).split(' ')) { if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w; }
  if (cur) out.push(cur);
  return out;
};
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${Math.round((o.size || 13) * 1.15)}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.bold ? ' font-weight="700"' : ''} fill="${o.fill || 'currentColor'}">${lines(s, o.wrap).map((t, i) => (i ? `<tspan x="${x}" dy="1.25em">${esc(t)}</tspan>` : esc(t))).join('')}</text>`;
// label with a leader line from (px,py) on the drawing to the text at (tx,ty)
const lab = (px, py, tx, ty, s, o = {}) => `<path d="M${px} ${py} L${tx - 4} ${ty - 4}" stroke="currentColor" stroke-width="1" opacity=".55" fill="none"/><circle cx="${px}" cy="${py}" r="2.5" fill="currentColor"/>${T(tx, ty, s, { wrap: 30, ...o })}`;
const svg = (w, h, inner, title) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">${inner}</svg>`;

// ---------- Thanjavur: section of the vimana (temple tower) ----------
export function vimana(L, cap, note) {
  const cx = 170, base = 380;
  let tiers = '';
  // sanctum walls, then 13 tapering storeys
  tiers += `<rect x="${cx - 95}" y="${base - 95}" width="190" height="95" fill="#b9b2a6" stroke="#6d665c"/>`;
  for (let i = 0; i < 13; i++) {
    const y = base - 95 - (i + 1) * 15, w0 = 180 - i * 9.5, w1 = 180 - (i + 1) * 9.5;
    tiers += `<path d="M${cx - w0 / 2} ${y + 15} L${cx - w1 / 2} ${y + 2} L${cx - w1 / 2} ${y} L${cx + w1 / 2} ${y} L${cx + w1 / 2} ${y + 2} L${cx + w0 / 2} ${y + 15} Z" fill="${i % 2 ? '#c9c2b5' : '#bdb6a9'}" stroke="#6d665c" stroke-width=".8"/>`;
  }
  const top = base - 95 - 13 * 15; // 90
  const inner = `${tiers}
<path d="M${cx - 70} ${base - 95} L${cx} ${top + 22} L${cx + 70} ${base - 95} Z" fill="none" stroke="#6d665c" stroke-dasharray="5 4"/>
<rect x="${cx - 34}" y="${top - 12}" width="68" height="12" fill="#e0a43c" stroke="#8a5a12"/>
<path d="M${cx - 30} ${top - 12} Q${cx - 30} ${top - 46} ${cx} ${top - 50} Q${cx + 30} ${top - 46} ${cx + 30} ${top - 12} Z" fill="#b9b2a6" stroke="#6d665c"/>
<path d="M${cx - 6} ${top - 50} L${cx - 6} ${top - 62} Q${cx} ${top - 74} ${cx + 6} ${top - 62} L${cx + 6} ${top - 50} Z" fill="#e0a43c" stroke="#8a5a12"/>
<rect x="${cx - 9}" y="${base - 60}" width="18" height="60" rx="8" fill="#5b5148"/>
<line x1="20" y1="${base}" x2="500" y2="${base}" stroke="currentColor" opacity=".5"/>
<path d="M40 ${base} L40 ${top - 74}" stroke="currentColor" stroke-width="1.2"/><path d="M34 ${top - 66} L40 ${top - 76} L46 ${top - 66}" fill="none" stroke="currentColor"/><path d="M34 ${base - 8} L40 ${base + 2} L46 ${base - 8}" fill="none" stroke="currentColor"/>
<text transform="translate(34 ${(base + top) / 2}) rotate(-90)" text-anchor="middle" font-size="14" fill="currentColor">${esc(L.height)}</text>
${lab(cx + 6, top - 68, 280, 22, L.kalasam)}
${lab(cx + 22, top - 32, 280, 52, L.dome)}
${lab(cx + 34, top - 6, 280, 86, L.slab, { bold: true })}
${T(280, 104, L.slab2, { size: 12, wrap: 32 })}
${lab(cx + 40, top + 90, 280, 160, L.storeys)}
${lab(cx + 10, top + 140, 280, 214, L.hollow)}
${lab(cx, base - 30, 280, 330, L.sanctum)}`;
  return fig(svg(520, 400, inner, cap), cap, note);
}

// ---------- Thanjavur: two layers of paintings on one wall ----------
export function paintLayers(L, cap, note) {
  const inner = `
<rect x="40" y="30" width="90" height="220" fill="#b9b2a6" stroke="#6d665c"/>
<rect x="130" y="30" width="26" height="220" fill="#c0603a"/>
<path d="M156 30 L190 30 L190 120 Q176 130 170 150 Q180 170 190 175 L190 250 L156 250 Z" fill="#3f6f8f"/>
<path d="M156 120 Q168 140 160 150 Q166 165 156 178 Z" fill="#c0603a"/>
<circle cx="146" cy="150" r="6" fill="#f3d27a"/>
${lab(80, 60, 230, 58, L.stone)}
${lab(143, 100, 230, 108, L.chola, { bold: true })}
${lab(176, 60, 230, 160, L.nayak)}
${lab(160, 150, 230, 212, L.found)}
${T(40, 278, L.light, { size: 12, wrap: 56 })}`;
  return fig(svg(520, 315, inner, cap), cap, note);
}

// ---------- Thanjavur: the ramp story (tradition, not proven) ----------
export function ramp(L, cap, note) {
  const inner = `
<line x1="10" y1="230" x2="510" y2="230" stroke="currentColor" opacity=".5"/>
<path d="M420 230 L430 120 L450 60 L470 120 L480 230 Z" fill="#bdb6a9" stroke="#6d665c"/>
<rect x="436" y="52" width="28" height="8" fill="#e0a43c" stroke="#8a5a12"/>
<path d="M30 230 L440 60" stroke="#8a5a12" stroke-width="3" stroke-dasharray="10 6" fill="none"/>
<rect x="120" y="183" width="26" height="16" rx="3" fill="#e0a43c" transform="rotate(-22 133 191)"/>
${T(20, 252, L.village, { size: 13, bold: true })}
${T(30, 70, L.ramp, { size: 13, wrap: 30 })}
${T(30, 120, L.notproven, { size: 12, fill: '#b04a2a', bold: true })}
${T(400, 252, L.tower, { size: 13 })}`;
  return fig(svg(520, 270, inner, cap), cap, note);
}

// ---------- Thanjavur: the shadow myth ----------
export function shadow(L, cap, note) {
  const tower = (x) => `<path d="M${x - 22} 200 L${x - 6} 90 L${x} 70 L${x + 6} 90 L${x + 22} 200 Z" fill="#bdb6a9" stroke="#6d665c"/>`;
  const inner = `
<line x1="10" y1="200" x2="510" y2="200" stroke="currentColor" opacity=".5"/>
<circle cx="120" cy="30" r="14" fill="#e0a43c"/>${tower(120)}<path d="M98 200 L142 200 L132 210 L108 210 Z" fill="#555" opacity=".55"/>
${T(120, 232, L.noon, { anchor: 'middle', size: 12 })}
<circle cx="330" cy="70" r="14" fill="#e0a43c"/>${tower(380)}<path d="M402 200 L505 214 L470 220 L380 205 Z" fill="#555" opacity=".55"/>
${T(400, 238, L.after, { anchor: 'middle', size: 12 })}`;
  return fig(svg(520, 250, inner, cap), cap, note);
}

// ---------- Kallanai: where the Kaveri splits (schematic map) ----------
export function riverMap(L, cap, note) {
  const inner = `
<rect x="0" y="0" width="520" height="300" fill="none"/>
<path d="M10 170 C60 170 80 168 110 165" stroke="#3f7fae" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M110 165 C160 120 260 105 330 112 C380 116 430 90 505 70" stroke="#3f7fae" stroke-width="7" fill="none"/>
<path d="M110 165 C170 200 260 210 330 195" stroke="#3f7fae" stroke-width="7" fill="none"/>
<path d="M330 195 C380 195 430 200 505 205" stroke="#3f7fae" stroke-width="5" fill="none"/>
<path d="M330 195 C380 215 420 245 500 270" stroke="#3f7fae" stroke-width="4" fill="none"/>
<path d="M330 195 C370 230 390 270 420 295" stroke="#3f7fae" stroke-width="3" fill="none"/>
<path d="M150 160 C200 135 270 128 318 138 C312 160 300 178 280 186 C230 196 180 188 150 172 Z" fill="#8fb36a" opacity=".55"/>
<rect x="322" y="146" width="16" height="58" rx="3" fill="#e0a43c" stroke="#8a5a12"/>
<circle cx="110" cy="165" r="5" fill="currentColor"/>
${T(14, 160, L.kaveri, { bold: true })}
${T(70, 190, L.mukkombu, { size: 12 })}
${T(200, 100, L.kollidam, { bold: true })}
${T(232, 162, L.srirangam, { anchor: 'middle', size: 12 })}
${T(180, 232, L.trichy, { size: 12 })}
${T(345, 140, L.kallanai, { bold: true, fill: '#8a5a12' })}
${T(430, 60, L.sea, { size: 12 })}
${T(410, 192, L.kaveri2, { size: 12 })}
${T(420, 262, L.vennaru, { size: 12 })}
${T(340, 292, L.canal, { size: 12 })}
`;
  return fig(svg(520, 300, inner, cap), cap, note);
}

// ---------- Kallanai: how a boulder makes its own foundation ----------
export function sinkingStone(L, cap, note) {
  const panel = (x, n, depth, extra) => `
<rect x="${x}" y="40" width="150" height="70" fill="#9cc3e0" opacity=".6"/>
<rect x="${x}" y="110" width="150" height="110" fill="#e3cf9c"/>
<path d="M${x + 10} 75 l20 0 m-6 -5 l6 5 l-6 5" stroke="#2c5d85" stroke-width="2" fill="none"/>
${extra}
<ellipse cx="${x + 75}" cy="${100 + depth}" rx="30" ry="18" fill="#7d776d" stroke="#4b463f"/>
${T(x + 75, 30, n, { anchor: 'middle', bold: true })}`;
  const inner = `
${panel(10, L.s1, 0, '')}
${panel(185, L.s2, 26, `<path d="M215 140 Q260 160 305 140" stroke="#b78f45" stroke-width="2" fill="none" stroke-dasharray="4 3"/>`)}
${panel(360, L.s3, 60, `<ellipse cx="410" cy="120" rx="26" ry="15" fill="#8a8479" stroke="#4b463f"/><ellipse cx="465" cy="124" rx="24" ry="14" fill="#8a8479" stroke="#4b463f"/><ellipse cx="437" cy="98" rx="24" ry="14" fill="#958f84" stroke="#4b463f"/>`)}
${T(85, 240, L.c1, { anchor: 'middle', size: 12 })}
${T(260, 240, L.c2, { anchor: 'middle', size: 12 })}
${T(435, 240, L.c3, { anchor: 'middle', size: 12 })}`;
  return fig(svg(520, 255, inner, cap), cap, note);
}
