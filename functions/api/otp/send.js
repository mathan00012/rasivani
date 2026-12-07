// POST /api/otp/send { email, lang } -> { ok }
// Emails a 6-digit sign-in code, but only to an email that is in the customer list.
// The reply is the same either way, so it does not tell anyone who has bought.
// Max 5 codes per email per hour; a code lasts 10 minutes.
import { MAIL_HEAD } from '../../../lib/rv-mail.js';
import { json, validEmail, hmacHex, cleanKey } from '../../../lib/rv-pay.js';
import { ensureSchema, ensureOtp } from '../../../lib/rv-db.js';

const HOUR = 3600e3, LIFE = 10 * 60e3, MAX_SENDS = 5;

export async function onRequestPost({ request, env }) {
  if (!env.DB || !env.RESEND_API_KEY || !env.MAIL_FROM || !env.RAZORPAY_KEY_SECRET) return json({ error: 'not_configured' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const email = String(b.email || '').trim().toLowerCase();
  if (!validEmail(email)) return json({ error: 'bad_input' }, 400);
  await ensureSchema(env); await ensureOtp(env);
  const has = await env.DB.prepare('SELECT 1 AS x FROM customers WHERE email = ?1 LIMIT 1').bind(email).first();
  if (!has) return json({ ok: true });
  const now = Date.now();
  const row = await env.DB.prepare('SELECT sends, window_start FROM otp WHERE email = ?1').bind(email).first();
  const fresh = !row || now - row.window_start >= HOUR;
  const sends = fresh ? 0 : row.sends;
  if (sends >= MAX_SENDS) return json({ error: 'wait' }, 429);
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
  const hash = await hmacHex(cleanKey(env.RAZORPAY_KEY_SECRET), `otp|${email}|${code}`);
  await env.DB.prepare(`INSERT INTO otp (email, code_hash, expires, tries, sends, window_start) VALUES (?1, ?2, ?3, 0, ?4, ?5)
    ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, expires = excluded.expires, tries = 0, sends = excluded.sends, window_start = excluded.window_start`)
    .bind(email, hash, now + LIFE, sends + 1, fresh ? now : row.window_start).run();
  const site = new URL(request.url).origin;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM, to: [email], reply_to: env.SUPPORT_EMAIL || undefined,
      subject: `${code} is your RasiVani code`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#23163f">${MAIL_HEAD}
        <p>Your RasiVani sign-in code:</p>
        <p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p>
        <p>Enter it on <a href="${site}/reports.html">${site}/reports.html</a> under "Already paid?" to see your reports. It works for 10 minutes.</p>
        <p style="color:#6b5f7a;font-size:13px">Didn't ask for this? You can ignore this email.</p>
        <p>— RasiVani</p></div>`
    })
  });
  if (!res.ok) { console.log('otp mail failed', res.status, await res.text()); return json({ error: 'mail' }, 500); }
  return json({ ok: true });
}
