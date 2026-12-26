// Owner moderation (ADMIN_TOKEN, as for /api/admin/customers):
// GET  /api/admin/reviews?token=…[&status=pending]   -> reviews to moderate + feedback summary per page
// POST /api/admin/reviews?token=…  { id, action: 'approve'|'reject'|'reply', reason?, reply? }
// Allowed reject reasons: abuse, personal_data, spam, off_topic, owner_test (the owner's own test purchases).
// Being negative is not a reason.
import { json } from '../../../lib/rv-pay.js';
import { isAdmin } from '../../../lib/rv-db.js';
import { ensureReviews, scrub } from '../../../lib/rv-reviews.js';

const REASONS = ['abuse', 'personal_data', 'spam', 'off_topic', 'owner_test'];

export async function onRequestGet({ request, env }) {
  if (!isAdmin(request, env)) return json({ error: 'forbidden' }, 403);
  if (!(await ensureReviews(env).catch(() => false))) return json({ error: 'no_database' }, 503);
  const status = new URL(request.url).searchParams.get('status') || 'pending';
  const reviews = await env.DB.prepare('SELECT * FROM reviews WHERE status = ?1 ORDER BY created_at DESC LIMIT 200').bind(status).all();
  const fb = await env.DB.prepare('SELECT page, COUNT(*) answers, SUM(helpful) yes FROM feedback GROUP BY page ORDER BY answers DESC LIMIT 200').all();
  const notes = await env.DB.prepare("SELECT created_at, page, lang, helpful, note FROM feedback WHERE note <> '' ORDER BY id DESC LIMIT 100").all();
  return json({ reviews: reviews.results, feedback: fb.results, notes: notes.results });
}

export async function onRequestPost({ request, env }) {
  if (!isAdmin(request, env)) return json({ error: 'forbidden' }, 403);
  if (!(await ensureReviews(env).catch(() => false))) return json({ error: 'no_database' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const id = String(b.id || ''), now = new Date().toISOString();
  if (!/^[0-9a-f]{24}$/.test(id)) return json({ error: 'bad_id' }, 400);
  if (b.action === 'approve') await env.DB.prepare("UPDATE reviews SET status = 'approved', reason = NULL, decided_at = ?2 WHERE id = ?1 AND consent = 1").bind(id, now).run();
  else if (b.action === 'reject') {
    if (!REASONS.includes(b.reason)) return json({ error: 'reason_required', allowed: REASONS }, 400);
    await env.DB.prepare("UPDATE reviews SET status = 'rejected', reason = ?2, decided_at = ?3 WHERE id = ?1").bind(id, b.reason, now).run();
  } else if (b.action === 'reply') await env.DB.prepare('UPDATE reviews SET reply = ?2, reply_at = ?3 WHERE id = ?1').bind(id, scrub(b.reply, 1000), now).run();
  else return json({ error: 'bad_action' }, 400);
  return json({ ok: true });
}
