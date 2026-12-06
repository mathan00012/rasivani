// GET /api/pay-status  ->  safe check after pasting the keys into Cloudflare: open https://rasivani.com/api/pay-status
// Never shows a key. Only says whether each is set, test or live, and what Razorpay answers.
import { json, rzp, cleanKey } from '../../lib/rv-pay.js';

export async function onRequestGet({ env }) {
  const rawId = String(env.RAZORPAY_KEY_ID || ''), rawSecret = String(env.RAZORPAY_KEY_SECRET || '');
  const id = cleanKey(rawId), secret = cleanKey(rawSecret);
  const out = {
    payments: id && secret ? 'keys set' : 'keys missing',
    mode: id.startsWith('rzp_live_') ? 'LIVE (real money)' : id.startsWith('rzp_test_') ? 'TEST (no real money)' : 'key id does not start with rzp_live_ or rzp_test_',
    key_id_extra_text_removed: rawId !== id,
    secret_length: secret.length,
    secret_extra_text_removed: rawSecret !== secret,
    secret_looks_like_key_id: secret.startsWith('rzp_'),
    razorpay_accepts_keys: false,
    email: env.RESEND_API_KEY && env.MAIL_FROM ? 'set' : 'not set (PDF still downloads on screen)'
  };
  if (id && secret) {
    try { await rzp(env, 'GET', '/orders?count=1'); out.razorpay_accepts_keys = true; }
    catch (e) { out.razorpay_says = (e.data && e.data.error && e.data.error.description) || e.message; }
  }
  return json(out);
}
