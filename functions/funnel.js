// Only this endpoint invokes a Pages Function. Never log requests or pass
// user-supplied values to Analytics Engine without an exact allowlist match.
const origin = 'https://canela-il.pages.dev';
const milestones = new Set([
  'view', 'menu', 'reviews', 'cart_add', 'cart_open',
  'express_1', 'express_2', 'express_3',
  'wa_ready', 'wa_cart', 'wa_checkout', 'wa_express', 'wa_repeat'
]);
const reply = status => new Response(null, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
});

export function onRequest({request, env}) {
  if (request.url !== origin + '/funnel') return reply(404);
  const ready = typeof env.FUNNEL?.writeDataPoint === 'function';
  // A deployment probe checks the binding without recording a fake event.
  if (request.method === 'GET') return reply(ready ? 204 : 503);
  if (request.method !== 'POST') return reply(405);

  const h = request.headers;
  const site = h.get('Sec-Fetch-Site');
  const source = h.get('Origin');
  // A no-referrer POST may carry a null origin. In that case, require
  // explicit same-origin fetch metadata. No cross-origin preflight is allowed.
  if ((site && site !== 'same-origin') ||
      (source !== origin && !(source === 'null' && site === 'same-origin'))) return reply(403);
  if (h.get('DNT') === '1' || h.get('Sec-GPC') === '1') return reply(204);
  if (h.has('Transfer-Encoding') ||
      (h.has('Content-Length') ? h.get('Content-Length') !== '0' : request.body !== null)) return reply(400);
  const fields = (h.get('X-Canela-Event') || '').split(':');
  const [language, event] = fields;
  if (fields.length !== 2 || !['ar', 'he'].includes(language) || !milestones.has(event)) return reply(400);
  if (!ready) return reply(503);
  try {
    env.FUNNEL.writeDataPoint({blobs: [event, language]});
    return reply(204);
  } catch {
    return reply(503);
  }
}
