// Customer list in Cloudflare D1 (binding name: DB). Filled after each verified payment by /api/verify.
// Used for the 12 monthly "month ahead" emails (Full Life Pack) and the admin CSV download.
// If the DB binding is not set up yet, every function here quietly does nothing.
import { hmacHex, cleanKey } from './rv-pay.js';

let ready = null;
export function ensureSchema(env) {
  if (!env.DB) return Promise.resolve(false);
  if (!ready) ready = env.DB.prepare(`CREATE TABLE IF NOT EXISTS customers (
    payment_id TEXT PRIMARY KEY, created_at TEXT NOT NULL, product TEXT, amount INTEGER, currency TEXT,
    name TEXT, email TEXT, phone TEXT, lang TEXT, chart_key TEXT, tz REAL, gender TEXT, country TEXT,
    news INTEGER DEFAULT 0, monthly INTEGER DEFAULT 0, months_sent INTEGER DEFAULT 0, last_sent TEXT, unsub INTEGER DEFAULT 0)`).run()
    .then(() => true).catch((e) => { ready = null; throw e; });
  return ready;
}

// Email sign-in codes: one row per email, the code stored only as an HMAC
let otpReady = null;
export function ensureOtp(env) {
  if (!env.DB) return Promise.resolve(false);
  if (!otpReady) otpReady = env.DB.prepare(`CREATE TABLE IF NOT EXISTS otp (
    email TEXT PRIMARY KEY, code_hash TEXT, expires INTEGER, tries INTEGER DEFAULT 0, sends INTEGER DEFAULT 0, window_start INTEGER)`).run()
    .then(() => true).catch((e) => { otpReady = null; throw e; });
  return otpReady;
}

const cut = (v, n) => String(v == null ? '' : v).replace(/[\r\n]/g, ' ').trim().slice(0, n);

// paid = { pay, order, notes } from paidOrder()
export async function saveCustomer(env, paid, country) {
  if (!(await ensureSchema(env))) return false;
  const { pay, order, notes: n } = paid;
  const tz = n.tz !== undefined && n.tz !== '' && !isNaN(+n.tz) ? +n.tz : null;
  await env.DB.prepare(`INSERT OR IGNORE INTO customers
    (payment_id, created_at, product, amount, currency, name, email, phone, lang, chart_key, tz, gender, country, news, monthly)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)`).bind(
    pay.id, new Date((pay.created_at || Date.now() / 1000) * 1000).toISOString(), cut(n.product, 20), order.amount, order.currency || 'INR',
    cut(n.name, 60), cut(n.email || pay.email, 200).toLowerCase(), cut(n.phone || pay.contact, 20), cut(n.lang || 'en', 5), cut(n.key, 120), tz,
    cut(n.g, 1), cut(country, 2), n.news === '1' ? 1 : 0, n.product === 'complete' ? 1 : 0
  ).run();
  return true;
}

// Link in each monthly email that stops them, without a login
export const unsubToken = (env, pid) => hmacHex(cleanKey(env.RAZORPAY_KEY_SECRET), `unsub|${pid}`).then((h) => h.slice(0, 24));

// Simple shared secret for the admin download and the daily trigger: ?token=… or "Authorization: Bearer …"
export function isAdmin(request, env) {
  const want = String(env.ADMIN_TOKEN || '');
  if (want.length < 16) return false;
  const url = new URL(request.url);
  const got = url.searchParams.get('token') || (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (got.length !== want.length) return false;
  let d = 0; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ got.charCodeAt(i);
  return d === 0;
}
