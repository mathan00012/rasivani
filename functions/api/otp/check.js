// POST /api/otp/check { email, code } -> { reports: [{ payment_id, product, key, token, email, name, tz, gender, lang, date }] }
// 5 wrong tries end the code. A used code cannot be used again.
import { json, validEmail, validKey, hmacHex, cleanKey, safeEqual, unlockToken } from '../../../lib/rv-pay.js';
import { ensureSchema, ensureOtp } from '../../../lib/rv-db.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB || !env.RAZORPAY_KEY_SECRET) return json({ error: 'not_configured' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const email = String(b.email || '').trim().toLowerCase(), code = String(b.code || '');
  if (!validEmail(email) || !/^\d{6}$/.test(code)) return json({ error: 'bad_code' }, 400);
  await ensureSchema(env); await ensureOtp(env);
  const row = await env.DB.prepare('SELECT code_hash, expires, tries FROM otp WHERE email = ?1').bind(email).first();
  if (!row || !row.code_hash || row.expires < Date.now()) return json({ error: 'bad_code' }, 400);
  if (row.tries >= 5) return json({ error: 'wait' }, 429);
  await env.DB.prepare('UPDATE otp SET tries = tries + 1 WHERE email = ?1').bind(email).run();
  const hash = await hmacHex(cleanKey(env.RAZORPAY_KEY_SECRET), `otp|${email}|${code}`);
  if (!safeEqual(hash, row.code_hash)) return json({ error: 'bad_code' }, 400);
  await env.DB.prepare('UPDATE otp SET code_hash = NULL, expires = 0 WHERE email = ?1').bind(email).run();
  const { results } = await env.DB.prepare(`SELECT payment_id, created_at, product, name, email, lang, chart_key, tz, gender
    FROM customers WHERE email = ?1 ORDER BY created_at DESC LIMIT 30`).bind(email).all();
  const reports = [];
  for (const c of results || []) {
    if (!validKey(c.chart_key)) continue;
    reports.push({ payment_id: c.payment_id, product: c.product, key: c.chart_key, token: await unlockToken(env, c.payment_id, c.product, c.chart_key),
      email: c.email, name: c.name || '', tz: c.tz == null ? '' : String(c.tz), gender: c.gender || '', lang: c.lang || '', date: c.created_at });
  }
  return json({ reports });
}
