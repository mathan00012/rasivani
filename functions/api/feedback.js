// POST /api/feedback  { page, helpful: true|false, note?, lang, t }  ->  { ok: true }
// "Was this explanation useful?" from free pages. Stores only the page key, yes/no, an optional note (emails,
// numbers and links removed) and the country code. No names, birth details or IP addresses.
import { json } from '../../lib/rv-pay.js';
import { ensureReviews, scrub, LANGS } from '../../lib/rv-reviews.js';

export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const page = String(b.page || '');
  if (!/^[a-z0-9-]{3,60}$/.test(page) || typeof b.helpful !== 'boolean') return json({ error: 'bad_input' }, 400);
  if (!(+b.t > 800)) return json({ ok: true }); // answered faster than a person can read: ignore quietly
  if (!(await ensureReviews(env).catch(() => false))) return json({ error: 'not_configured' }, 503);
  const lang = LANGS.includes(b.lang) ? b.lang : 'en';
  await env.DB.prepare('INSERT INTO feedback (created_at, page, lang, helpful, note, country) VALUES (?1, ?2, ?3, ?4, ?5, ?6)')
    .bind(new Date().toISOString(), page, lang, b.helpful ? 1 : 0, scrub(b.note, 500), String((request.cf && request.cf.country) || '').slice(0, 2)).run();
  return json({ ok: true });
}
