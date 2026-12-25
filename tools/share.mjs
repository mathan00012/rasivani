// WhatsApp share links. Plain links to wa.me (no script), so they work on any phone and in any browser.
// Most RasiVani visitors come from WhatsApp-heavy Tamil, Telugu and Hindi families; a one-tap "send to family"
// button on the rasi palan pages is the cheapest way to get new visitors.
const WA_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></svg>';

const unescape = (s) => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const waHref = (text, url) => `https://wa.me/?text=${encodeURIComponent(`${unescape(text).trim()}\n${url}`)}`;

export const waLink = (text, url, label, cls = 'wa-share') =>
  `<a class="${cls}" href="${escAttr(waHref(text, url))}" target="_blank" rel="noopener">${WA_ICON}<span>${escText(label)}</span></a>`;

// Pages that get the button under their first heading: daily and per-rasi palan, yearly and peyarchi palan,
// Pongal / Sankranti palan, rasi and festival pages.
const SHARE_PAGES = /^(rasi-palan|rasi-palan-2027|sani-peyarchi-2027|guru-peyarchi-2027|pongal-rasi-palan-2027|makar-sankranti-rashifal-2027|sankranti-rasi-phalalu-2027|rasi|festivals)\//;

export function waPageButton({ file, title, body, url, label }) {
  if (!label || !SHARE_PAGES.test(String(file)) || body.includes('class="wa-share wa-page"')) return body;
  const i = body.indexOf('</h1>');
  if (i < 0) return body;
  const text = unescape(title).replace(/\s*\|\s*RasiVani\s*$/, '');
  return body.slice(0, i + 5) + `\n<p class="wa-row">${waLink(text, url, label, 'wa-share wa-page')}</p>` + body.slice(i + 5);
}
