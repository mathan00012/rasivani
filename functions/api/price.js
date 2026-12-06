// GET /api/price -> { currency, symbol, prices: { birth: '4.99', ... } }
// The reports page shows these. The country comes from Cloudflare; the server decides the price again at /api/order.
import { json, currencyFor, priceFor, PRICES, SYMBOL } from '../../lib/rv-pay.js';

export async function onRequestGet({ request }) {
  const currency = currencyFor(request.cf && request.cf.country);
  const prices = {};
  for (const k of Object.keys(PRICES)) { const v = priceFor(k, currency) / 100; prices[k] = currency === 'INR' ? String(v) : v.toFixed(2); }
  return new Response(JSON.stringify({ currency, symbol: SYMBOL[currency] || currency + ' ', prices }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store', Vary: 'CF-IPCountry' }
  });
}
