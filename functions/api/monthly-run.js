// POST/GET /api/monthly-run?token=ADMIN_TOKEN
// Sends the Full Life Pack "month ahead" emails that are due today (India time): one a month for 12 months,
// on the day of the month the pack was bought (the last day of a short month for the 29th–31st).
// Called once a day by .github/workflows/monthly-mail.yml. A missed day is caught up later in the same month.
//   &dry=1            list who is due, send nothing
//   &preview=pay_XXX  show that customer's next email in the browser, send nothing
import { json } from '../../lib/rv-pay.js';
import { ensureSchema, unsubToken, isAdmin } from '../../lib/rv-db.js';
import { MonthAhead } from '../../lib/month-env.js';

const IST = 5.5 * 3600000;
const pad = (n) => String(n).padStart(2, '0');
const ymOf = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;

function emailFor(row, site, unsubUrl, now) {
  return MonthAhead.build({
    key: row.chart_key, tz: row.tz, gender: row.gender, lang: row.lang, name: row.name, n: row.months_sent + 1,
    from: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12)),
    openUrl: `${site}/reports`, unsubUrl
  });
}

async function run({ request, env }) {
  if (!isAdmin(request, env)) return json({ error: 'forbidden' }, 403);
  if (!env.DB) return json({ error: 'no_database', help: 'Add the D1 binding named DB (see MONTHLY-EMAIL-SETUP.md)' }, 503);
  await ensureSchema(env);
  const url = new URL(request.url), site = url.origin;
  const now = new Date(Date.now() + IST); // India date
  const ym = ymOf(now), D = now.getUTCDate(), dim = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
  const unsubLink = async (pid) => `${site}/api/unsubscribe?p=${pid}&t=${await unsubToken(env, pid)}`;

  const preview = url.searchParams.get('preview');
  if (preview) {
    const row = await env.DB.prepare('SELECT * FROM customers WHERE payment_id = ?1').bind(preview).first();
    if (!row) return json({ error: 'not_found' }, 404);
    const mail = emailFor(row, site, await unsubLink(row.payment_id), now);
    return new Response(`<!doctype html><meta charset="utf-8"><title>${mail.subject.replace(/</g, '&lt;')}</title><p style="font:13px Arial;color:#666">Subject: ${mail.subject.replace(/</g, '&lt;')}</p>${mail.html}`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  }

  const { results } = await env.DB.prepare(`SELECT * FROM customers WHERE monthly = 1 AND unsub = 0 AND months_sent < 12
    AND (last_sent IS NULL OR last_sent <> ?1) AND email <> '' AND chart_key <> '' ORDER BY created_at`).bind(ym).all();
  const due = results.filter((row) => {
    const p = new Date(Date.parse(row.created_at) + IST);
    const months = (now.getUTCFullYear() - p.getUTCFullYear()) * 12 + now.getUTCMonth() - p.getUTCMonth();
    return months >= 1 && months <= 12 && row.months_sent < months && D >= Math.min(p.getUTCDate(), dim);
  });
  const dry = url.searchParams.get('dry') === '1';
  if (dry) return json({ date: now.toISOString().slice(0, 10), due: due.map((r) => ({ payment_id: r.payment_id, email: r.email, next: r.months_sent + 1, lang: r.lang })) });
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return json({ error: 'mail_not_configured' }, 503);

  const max = Math.min(Number(env.MONTHLY_MAX || 90), 95); // Resend free plan: 100 emails a day
  const sent = [], failed = [];
  for (const row of due.slice(0, max)) {
    try {
      const unsubUrl = await unsubLink(row.payment_id);
      const mail = emailFor(row, site, unsubUrl, now);
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: env.MAIL_FROM, to: [row.email], reply_to: env.SUPPORT_EMAIL || undefined, subject: mail.subject, html: mail.html,
          headers: { 'List-Unsubscribe': `<${unsubUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
        })
      });
      if (!res.ok) throw new Error('resend ' + res.status);
      await env.DB.prepare('UPDATE customers SET months_sent = months_sent + 1, last_sent = ?1 WHERE payment_id = ?2').bind(ym, row.payment_id).run();
      sent.push(row.payment_id);
    } catch (e) {
      console.log('monthly email failed', row.payment_id, e.message);
      failed.push(row.payment_id);
    }
  }
  return json({ date: now.toISOString().slice(0, 10), due: due.length, sent: sent.length, failed, left_for_tomorrow: Math.max(0, due.length - max) });
}

export const onRequestPost = run;
export const onRequestGet = run;
