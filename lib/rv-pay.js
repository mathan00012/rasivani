// Shared helpers for the Cloudflare Pages Functions in /functions/api.
// Secrets (set in Cloudflare → Pages project → Settings → Variables and secrets):
//   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET  – from Razorpay Dashboard → Account & Settings → API keys
//   RESEND_API_KEY                         – from resend.com → API keys
//   MAIL_FROM     e.g. "RasiVani <reports@rasivani.com>" (domain verified in Resend)
//   SUPPORT_EMAIL e.g. "hello@rasivani.com"

// Prices in paise. The browser never decides the price.
export const PRICES = { career: 4900, marriage: 4900, birth: 4900, complete: 9900, star: 4900, naming: 4900, jobs: 4900, abroad: 4900, couple: 9900, muhurtham: 4900 };
// Buyers outside India pay 4.99 / 9.99 in their own currency (Razorpay international payments).
// Amounts are in the currency's smallest unit (cents). Only 2-decimal currencies are used.
export const INTL_PRICES = { career: 499, marriage: 499, birth: 499, complete: 999, star: 499, naming: 499, jobs: 499, abroad: 499, couple: 999, muhurtham: 499 };
const EUR = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' ');
const COUNTRY_CURRENCY = {
  US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', SG: 'SGD', MY: 'MYR', AE: 'AED', SA: 'SAR', QA: 'QAR',
  CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', HK: 'HKD', ZA: 'ZAR', LK: 'LKR', NP: 'NPR', MU: 'MUR', FJ: 'FJD',
  TT: 'TTD', GY: 'GYD', BD: 'BDT'
};
export const SYMBOL = { INR: '₹', USD: '$', GBP: '£', EUR: '€', CAD: 'CA$', AUD: 'A$', NZD: 'NZ$', SGD: 'S$', MYR: 'RM ', AED: 'AED ', SAR: 'SAR ', QAR: 'QAR ',
  CHF: 'CHF ', SEK: 'SEK ', NOK: 'NOK ', DKK: 'DKK ', HKD: 'HK$', ZAR: 'R ', LKR: 'LKR ', NPR: 'NPR ', MUR: 'MUR ', FJD: 'FJ$', TTD: 'TT$', GYD: 'GY$', BDT: 'BDT ' };
// Country comes from Cloudflare (request.cf.country), not from the browser. India and unknown → INR.
export function currencyFor(country) {
  const c = String(country || '').toUpperCase();
  if (!c || c === 'IN' || c === 'XX' || c === 'T1') return 'INR';
  if (EUR.includes(c)) return 'EUR';
  return COUNTRY_CURRENCY[c] || 'USD';
}
export const priceFor = (product, currency) => (currency === 'INR' ? PRICES : INTL_PRICES)[product];
export const MAX_EMAILS = 5;

export const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
});

const enc = new TextEncoder();
export async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
// The unlock token ties one payment to one product and one person's birth data
export const unlockToken = (env, paymentId, product, key) => hmacHex(cleanKey(env.RAZORPAY_KEY_SECRET), `unlock|${paymentId}|${product}|${key}`).then((h) => h.slice(0, 40));

const ONE_KEY = /^-?\d{4}-\d{1,2}-\d{1,2}-\d{1,2}-\d{1,2}-(-?\d{1,3}\.\d{2})-(-?\d{1,3}\.\d{2})$/;
// One person's chart code, or two joined by "+" (Couple Match Report)
export const validKey = (k) => typeof k === 'string' && k.length < 120 && k.split('+').length <= 2 && k.split('+').every((x) => ONE_KEY.test(x));
export const validEmail = (e) => typeof e === 'string' && e.length < 200 && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(e);

// Keys pasted into Cloudflare sometimes carry a space, a line break or a "Key Id:" label: keep only the key itself.
export const cleanKey = (v) => String(v || '').trim().split(/\s+/).pop().replace(/^['"]|['"]$/g, '');
export async function rzp(env, method, path, body) {
  const id = cleanKey(env.RAZORPAY_KEY_ID), secret = cleanKey(env.RAZORPAY_KEY_SECRET);
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: { Authorization: 'Basic ' + btoa(`${id}:${secret}`), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(`razorpay ${res.status}`); e.data = data; throw e; }
  return data;
}

// Confirms a payment is paid (capturing it if needed) and belongs to an order made by /api/order.
export async function paidOrder(env, paymentId) {
  let pay = await rzp(env, 'GET', `/payments/${encodeURIComponent(paymentId)}`);
  if (!pay.order_id) return null;
  const order = await rzp(env, 'GET', `/orders/${encodeURIComponent(pay.order_id)}`);
  const n = order.notes || {};
  const cur = order.currency || 'INR';
  if (!PRICES[n.product] || order.amount !== priceFor(n.product, cur) || pay.amount !== order.amount || pay.currency !== cur) return null;
  if (pay.status === 'authorized') pay = await rzp(env, 'POST', `/payments/${pay.id}/capture`, { amount: pay.amount, currency: cur });
  if (pay.status !== 'captured') return null;
  return { pay, order, notes: n };
}
