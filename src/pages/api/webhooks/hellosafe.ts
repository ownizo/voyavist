import type { APIRoute } from 'astro';
import { verifyWebhook } from '../../../lib/atlas';
import { env } from '../../../lib/env';
import { notify } from '../../../lib/notify';
import { loadSale, saveSale } from '../../../lib/store';

export const prerender = false;

/**
 * HelloSafe sales webhook (sale.confirmed, sale.cancelled): https://voyavist.com/api/webhooks/hellosafe
 * HelloSafe retries anything that is not 2xx, so a failed email answers 500 and is tried again;
 * a sale already stored and announced answers 200 without a second email.
 */
export const POST: APIRoute = async ({ request }) => {
  const secret = env('ATLAS_WEBHOOK_SECRET');
  if (!secret) return new Response('Webhook not configured', { status: 503 });
  const raw = await request.text();
  if (!verifyWebhook(raw, request.headers.get('x-atlas-timestamp'), request.headers.get('x-atlas-signature'), secret)) return new Response('Invalid signature', { status: 401 });

  let event: any;
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }
  const id = String(event?.id ?? '');
  if (!/^[\w.:-]{1,200}$/.test(id)) return new Response('Event without id', { status: 400 });

  const known = await loadSale(id);
  if (known?.notified) return new Response('ok');
  const receivedAt = known?.receivedAt ?? new Date().toISOString();
  if (!known) await saveSale(id, { receivedAt, notified: false, event });

  const d = event.data ?? {};
  const money = (m?: { amount?: number; currency?: string } | null) => (m?.amount != null ? `${m.amount} ${m.currency ?? ''}` : '—');
  const result = await notify(
    `Voyavist · ${event.type}${event.livemode === false ? ' (test)' : ''}`,
    [
      ['Order', String(d.orderId ?? '—')],
      ['Status', `${d.status ?? '—'}${d.reason ? ` (${d.reason})` : ''}`],
      ['Insurer', String(d.insurer ?? '—')],
      ['Premium', money(d.premium)],
      ['Paid by customer', money(d.paid)],
      ['Commission', money(d.commission)],
      ['Reference', String(d.clickRef ?? '—')],
      ['Date', String(d.occurredAt ?? event.createdAt ?? '—')],
      ['Event', id]
    ],
    `hellosafe-${id}`
  );
  if (result === 'failed') return new Response('Notification failed, please retry', { status: 500 });
  if (result === 'sent') await saveSale(id, { receivedAt, notified: true, event });
  return new Response('ok');
};

/** Opening the address in a browser shows whether the webhook can receive events. Reveals no value. */
export const GET: APIRoute = () => {
  const missing = ['ATLAS_WEBHOOK_SECRET', 'RESEND_API_KEY'].filter((name) => !env(name));
  return new Response(missing.length ? `Not ready. Missing in Netlify: ${missing.join(', ')}` : 'Webhook ready. HelloSafe sends events here with POST.', { status: missing.length ? 503 : 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
};
