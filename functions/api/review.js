// POST /api/review  { payment_id, product, key, token, rating 1-5, body, name?, consent, lang, t }  ->  { ok, status }
// Only a real buyer can write one: the unlock token is the one /api/verify gave for that paid report.
// One review per payment (a second one replaces the first while it is still pending). Nothing is public until
// the owner approves it in /api/admin/reviews, and only if consent is true.
import { json, unlockToken, safeEqual, validKey } from '../../lib/rv-pay.js';
import { ensureReviews, scrub, reviewId, PRODUCTS, LANGS } from '../../lib/rv-reviews.js';

export async function onRequestPost({ request, env }) {
  if (!env.RAZORPAY_KEY_SECRET) return json({ error: 'not_configured' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const pid = String(b.payment_id || ''), product = String(b.product || ''), key = String(b.key || '');
  const rating = Math.round(+b.rating), body = scrub(b.body, 1000);
  if (!/^pay_[A-Za-z0-9]{6,30}$/.test(pid) || !PRODUCTS.includes(product) || !validKey(key) || !(rating >= 1 && rating <= 5)) return json({ error: 'bad_input' }, 400);
  if (body.length < 10) return json({ error: 'too_short' }, 400);
  if (!(+b.t > 3000)) return json({ error: 'too_fast' }, 400);
  const want = await unlockToken(env, pid, product, key);
  if (!safeEqual(want, String(b.token || ''))) return json({ error: 'not_verified' }, 403);
  if (!(await ensureReviews(env).catch(() => false))) return json({ error: 'not_configured' }, 503);
  const id = await reviewId(env, pid);
  const have = await env.DB.prepare('SELECT status FROM reviews WHERE id = ?1').bind(id).first();
  if (have && have.status !== 'pending') return json({ error: 'already_reviewed' }, 409);
  await env.DB.prepare(`INSERT OR REPLACE INTO reviews (id, created_at, product, lang, rating, body, display_name, consent, status, country)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'pending', ?9)`).bind(id, new Date().toISOString(), product, LANGS.includes(b.lang) ? b.lang : 'en',
    rating, body, scrub(b.name, 40), b.consent === true ? 1 : 0, String((request.cf && request.cf.country) || '').slice(0, 2)).run();
  return json({ ok: true, status: 'pending' });
}
