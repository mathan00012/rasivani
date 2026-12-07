// POST /api/verify
//  After checkout: { order_id, payment_id, signature, product, key }
//  Recovery:       { payment_id, key? }  (payment ID from the Razorpay receipt; birth details optional,
//                   the reply carries the paid chart key so the page can rebuild the report)
// -> { payment_id, product, token, email }
import { json, hmacHex, safeEqual, unlockToken, validKey, paidOrder, cleanKey } from '../../lib/rv-pay.js';
import { saveCustomer } from '../../lib/rv-db.js';

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.RAZORPAY_KEY_SECRET) return json({ error: 'not_configured' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const pid = String(b.payment_id || '');
  const recovery = !b.signature;
  if (!/^pay_[A-Za-z0-9]{6,30}$/.test(pid) || (!recovery && !validKey(b.key))) return json({ error: 'bad_input' }, 400);
  if (b.signature) {
    const expect = await hmacHex(cleanKey(env.RAZORPAY_KEY_SECRET), `${b.order_id}|${pid}`);
    if (!safeEqual(expect, String(b.signature))) return json({ error: 'bad_signature' }, 400);
  }
  try {
    const paid = await paidOrder(env, pid);
    if (!paid || !validKey(paid.notes.key)) return json({ error: 'not_found' }, 404);
    // Checkout must match exactly; recovery trusts the payment ID (the email can only go to the buyer's own address)
    if (!recovery && (paid.notes.key !== b.key || paid.order.id !== b.order_id)) return json({ error: 'not_found' }, 404);
    const product = paid.notes.product, key = paid.notes.key, n = paid.notes;
    // Customer list (only once the DB binding exists); never blocks the unlock
    const save = saveCustomer(env, paid, request.cf && request.cf.country).catch((e) => console.log('customer save failed', e.message));
    if (waitUntil) waitUntil(save); else await save;
    return json({ payment_id: pid, product, key, token: await unlockToken(env, pid, product, key), email: n.email || paid.pay.email || '',
      name: n.name || '', tz: n.tz || '', gender: n.g || '', place: n.place || '', name2: n.name2 || '', place2: n.place2 || '', lang: n.lang || '' });
  } catch (e) {
    return json({ error: 'not_found' }, 404);
  }
}
