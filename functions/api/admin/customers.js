// GET /api/admin/customers?token=ADMIN_TOKEN            -> customers.csv (opens in Excel / Google Sheets)
//     &format=json                                       -> JSON instead
//     &sync=1[&skip=0]                                   -> first copies up to 20 recent paid orders from Razorpay
//                                                           (for payments made before the database was set up)
import { json, rzp, paidOrder } from '../../../lib/rv-pay.js';
import { ensureSchema, saveCustomer, isAdmin } from '../../../lib/rv-db.js';

const COLS = ['created_at', 'payment_id', 'product', 'amount', 'currency', 'name', 'email', 'phone', 'lang', 'country', 'news', 'monthly', 'months_sent', 'last_sent', 'unsub'];
const csvCell = (v) => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) || /^[=+\-@]/.test(s) ? `"${s.replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"` : s; };

export async function onRequestGet({ request, env }) {
  if (!isAdmin(request, env)) return json({ error: 'forbidden' }, 403);
  if (!env.DB) return json({ error: 'no_database', help: 'Add the D1 binding named DB (see MONTHLY-EMAIL-SETUP.md)' }, 503);
  await ensureSchema(env);
  const url = new URL(request.url);
  let synced = 0;
  if (url.searchParams.get('sync') === '1') {
    const skip = Math.max(0, Number(url.searchParams.get('skip') || 0));
    const list = await rzp(env, 'GET', `/payments?count=20&skip=${skip}`);
    for (const p of list.items || []) {
      if (p.status !== 'captured' || !p.order_id) continue;
      const have = await env.DB.prepare('SELECT 1 FROM customers WHERE payment_id = ?1').bind(p.id).first();
      if (have) continue;
      try { const paid = await paidOrder(env, p.id); if (paid && await saveCustomer(env, paid, '')) synced++; } catch (e) { /* skip */ }
    }
  }
  const { results } = await env.DB.prepare('SELECT * FROM customers ORDER BY created_at DESC').all();
  if (url.searchParams.get('format') === 'json') return json({ synced, customers: results });
  const csv = [COLS.join(','), ...results.map((r) => COLS.map((c) => csvCell(r[c])).join(','))].join('\r\n');
  return new Response('﻿' + csv, { headers: {
    'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store',
    'Content-Disposition': `attachment; filename="rasivani-customers-${new Date().toISOString().slice(0, 10)}.csv"`, 'X-Synced': String(synced)
  } });
}
