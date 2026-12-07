// POST /api/order  { product, key, lang, email, name, phone?, news?, tz?, gender?, place?, name2?, place2? }  ->  { order_id, amount, key_id }
import { PRICES, json, rzp, validKey, validEmail, cleanKey, currencyFor, priceFor } from '../../lib/rv-pay.js';

export async function onRequestPost({ request, env }) {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return json({ error: 'not_configured' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const product = String(b.product || '');
  if (!PRICES[product] || !validKey(b.key) || !validEmail(b.email)) return json({ error: 'bad_input' }, 400);
  try {
    const notes = { product, key: b.key, lang: String(b.lang || 'en').slice(0, 5), email: b.email, name: String(b.name || '').slice(0, 60) };
    // For the customer list and the monthly emails (stored after payment, see lib/rv-db.js)
    const phone = String(b.phone || '').replace(/[^0-9+]/g, '').slice(0, 16);
    if (phone.replace(/\D/g, '').length >= 7) notes.phone = phone;
    if (b.news) notes.news = '1';
    if (b.tz !== undefined && b.tz !== '' && !isNaN(+b.tz) && Math.abs(+b.tz) <= 14) notes.tz = String(+b.tz);
    if (b.gender === 'm' || b.gender === 'f') notes.g = b.gender;
    // Lets "Already paid?" reopen the report from the payment ID alone
    const txt = (v) => String(v || '').replace(/[\r\n<>]/g, ' ').slice(0, 60);
    if (b.place) notes.place = txt(b.place);
    if (b.name2) notes.name2 = txt(b.name2);
    if (b.place2) notes.place2 = txt(b.place2);
    const make = (currency) => rzp(env, 'POST', '/orders', { amount: priceFor(product, currency), currency, receipt: `rv-${Date.now().toString(36)}`, notes });
    // Local currency first; if Razorpay refuses it, USD; then rupees.
    const tries = [...new Set([currencyFor(request.cf && request.cf.country), 'USD', 'INR'])];
    let order, lastErr;
    for (const c of (tries[0] === 'INR' ? ['INR'] : tries)) {
      try { order = await make(c); break; } catch (e) { lastErr = e; if (e.data && e.data.error && /auth/i.test(e.data.error.description || '')) break; }
    }
    if (!order) throw lastErr;
    return json({ order_id: order.id, amount: order.amount, currency: order.currency, key_id: cleanKey(env.RAZORPAY_KEY_ID) });
  } catch (e) {
    console.log('razorpay order failed', e.message, JSON.stringify((e.data && e.data.error) || {}));
    // 500, not 502: Cloudflare swaps 502 replies for its own HTML error page
    return json({ error: 'gateway', detail: (e.data && e.data.error && e.data.error.description) || e.message }, 500);
  }
}
