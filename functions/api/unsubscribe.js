// /api/unsubscribe?p=pay_XXX&t=TOKEN  – stops the monthly emails for one purchase.
// GET shows a confirm button (mail scanners open links, so GET alone never unsubscribes).
// POST unsubscribes; mail apps also POST here for one-click unsubscribe (List-Unsubscribe-Post).
import { safeEqual } from '../../lib/rv-pay.js';
import { ensureSchema, unsubToken } from '../../lib/rv-db.js';

const page = (body) => new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>RasiVani emails</title><body style="font:16px/1.5 Arial,sans-serif;color:#23163f;max-width:520px;margin:40px auto;padding:0 16px">${body}
<p style="margin-top:32px"><a href="/">RasiVani</a></p></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });

async function check(request, env) {
  const url = new URL(request.url), p = url.searchParams.get('p') || '', t = url.searchParams.get('t') || '';
  if (!env.RAZORPAY_KEY_SECRET || !/^pay_[A-Za-z0-9]{6,30}$/.test(p)) return null;
  return safeEqual(await unsubToken(env, p), t) ? { p, t } : null;
}

export async function onRequestGet({ request, env }) {
  const ok = await check(request, env);
  if (!ok) return page('<p>This link is not valid. Write to us and we will stop the emails for you.</p>');
  return page(`<h1 style="font-size:22px">Stop the monthly emails?</h1>
<p>You will no longer get the monthly “month ahead” emails for this Full Life Pack. Your report stays available on the site.</p>
<form method="post"><button style="font:inherit;background:#c2185b;color:#fff;border:0;padding:10px 18px;border-radius:8px">Yes, stop them</button></form>`);
}

export async function onRequestPost({ request, env }) {
  const ok = await check(request, env);
  if (!ok || !env.DB) return page('<p>This link is not valid. Write to us and we will stop the emails for you.</p>');
  await ensureSchema(env);
  await env.DB.prepare('UPDATE customers SET unsub = 1, news = 0 WHERE payment_id = ?1').bind(ok.p).run();
  return page('<h1 style="font-size:22px">Done</h1><p>You will not get any more monthly emails from RasiVani. Thank you for being with us.</p>');
}
