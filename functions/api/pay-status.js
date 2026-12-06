// GET /api/pay-status  ->  { payments, mode, email }
// A safe check page for after the keys are pasted into Cloudflare: open https://rasivani.com/api/pay-status
// It never shows a key, only whether each one is set and whether it is a test or live key.
import { json, rzp } from '../../lib/rv-pay.js';

export async function onRequestGet({ env }) {
  const id = String(env.RAZORPAY_KEY_ID || '');
  const out = {
    payments: id && env.RAZORPAY_KEY_SECRET ? 'keys set' : 'keys missing',
    mode: id.startsWith('rzp_live_') ? 'LIVE (real money)' : id.startsWith('rzp_test_') ? 'TEST (no real money)' : 'unknown',
    razorpay_accepts_keys: false,
    email: env.RESEND_API_KEY && env.MAIL_FROM ? 'set' : 'not set (PDF still downloads on screen)'
  };
  if (out.payments === 'keys set') {
    try { await rzp(env, 'GET', '/orders?count=1'); out.razorpay_accepts_keys = true; } catch (e) { out.razorpay_accepts_keys = false; }
  }
  return json(out);
}
