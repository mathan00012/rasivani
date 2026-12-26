// Reviews and free-page feedback in Cloudflare D1 (binding DB), used by /api/review, /api/reviews, /api/feedback
// and /api/admin/reviews. Rules (shown on /reviews/):
//   - a review can only be written with the unlock token of a real paid report, one per payment;
//   - nothing is public until the owner approves it, and the buyer ticked consent;
//   - a review is refused only for abuse, other people's personal data, spam/ads or not being about the report,
//     never for being negative; the reason is stored;
//   - the payment ID is never stored here (only an HMAC of it), names are optional ("Anonymous" by default).
import { hmacHex, cleanKey } from './rv-pay.js';

let ready = null;
export function ensureReviews(env) {
  if (!env.DB) return Promise.resolve(false);
  if (!ready) ready = env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY, created_at TEXT NOT NULL, product TEXT, lang TEXT, rating INTEGER, body TEXT, display_name TEXT,
      consent INTEGER DEFAULT 0, status TEXT DEFAULT 'pending', reason TEXT, reply TEXT, reply_at TEXT, decided_at TEXT, country TEXT)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, page TEXT, lang TEXT, helpful INTEGER, note TEXT, country TEXT)`)
  ]).then(() => true).catch((e) => { ready = null; throw e; });
  return ready;
}

// Remove emails, phone numbers and links from free text before it is stored
export const scrub = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ')
  .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email removed]')
  .replace(/(?:https?:\/\/|www\.)\S+/gi, '[link removed]')
  .replace(/(?:\+?\d[\s-]?){7,}/g, '[number removed]')
  .replace(/\s+/g, ' ').trim().slice(0, n);

export const reviewId = (env, pid) => hmacHex(cleanKey(env.RAZORPAY_KEY_SECRET), `review|${pid}`).then((h) => h.slice(0, 24));
export const PRODUCTS = ['career', 'marriage', 'birth', 'complete', 'star', 'naming', 'jobs', 'abroad', 'couple', 'muhurtham'];
export const LANGS = ['en', 'ta', 'te', 'kn', 'ml', 'hi', 'mr', 'bn', 'gu', 'or'];
