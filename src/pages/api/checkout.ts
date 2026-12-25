import type { APIRoute } from 'astro';
import { embeddedCheckout, purchaseLink } from '../../lib/quotes';
import { isKey } from '../../lib/store';
import { json } from './_json';

export const prerender = false;

/** POST { key, offerId } → { url, embedUrl }; 410 when the quote is older than 6 hours. */
export const POST: APIRoute = async ({ request }) => {
  const a: any = await request.json().catch(() => null);
  const offerId = Number(a?.offerId);
  if (!isKey(a?.key) || !Number.isInteger(offerId) || offerId < 1) return json({ error: 'invalid' }, 400);
  try {
    const url = await purchaseLink(a.key, offerId);
    return url ? json({ url, embedUrl: await embeddedCheckout(url) }) : json({ error: 'expired' }, 410);
  } catch (e) {
    console.error('[checkout]', (e as Error).message);
    return json({ error: 'unavailable' }, 502);
  }
};
