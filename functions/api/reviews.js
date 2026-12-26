// GET /api/reviews?product=&lang=&rating=&limit=  ->  { total, average, counts:{1..5}, reviews:[...] }
// Public list: approved reviews with consent only, newest first, never filtered by rating unless the visitor asks.
import { json } from '../../lib/rv-pay.js';
import { ensureReviews, PRODUCTS, LANGS } from '../../lib/rv-reviews.js';

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), where = ["status = 'approved'", 'consent = 1'], args = [];
  const product = u.searchParams.get('product'), lang = u.searchParams.get('lang'), rating = +u.searchParams.get('rating');
  if (PRODUCTS.includes(product)) { args.push(product); where.push(`product = ?${args.length}`); }
  if (LANGS.includes(lang)) { args.push(lang); where.push(`lang = ?${args.length}`); }
  const limit = Math.min(50, Math.max(1, +u.searchParams.get('limit') || 20));
  if (!(await ensureReviews(env).catch(() => false))) return json({ total: 0, average: null, counts: {}, reviews: [] });
  const w = where.join(' AND ');
  const agg = await env.DB.prepare(`SELECT rating, COUNT(*) n FROM reviews WHERE ${w} GROUP BY rating`).bind(...args).all();
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }; let total = 0, sum = 0;
  for (const r of agg.results) { counts[r.rating] = r.n; total += r.n; sum += r.n * r.rating; }
  const rw = rating >= 1 && rating <= 5 ? `${w} AND rating = ${Math.round(rating)}` : w;
  const list = await env.DB.prepare(`SELECT product, lang, rating, body, display_name, substr(created_at,1,7) month, reply FROM reviews WHERE ${rw} ORDER BY created_at DESC LIMIT ${limit}`).bind(...args).all();
  return new Response(JSON.stringify({ total, average: total ? Math.round((sum / total) * 10) / 10 : null, counts, reviews: list.results }),
    { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}
