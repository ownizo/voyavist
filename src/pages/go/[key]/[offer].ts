import type { APIRoute } from 'astro';
import { purchaseLink } from '../../../lib/quotes';
import { isKey } from '../../../lib/store';
import { SITE } from '../../../site';

export const prerender = false;

const HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const to = (Location: string) => new Response(null, { status: 302, headers: { ...HEADERS, Location } });
// Link previews and crawlers must not create purchase links.
const BOT = /bot|crawl|spider|preview|externalhit|whatsapp|telegram|slack|discord|curl|wget|python|node|headless|chatgpt-user|claude-user|perplexity/i;

/** Buy link given to AI assistants: opens the HelloSafe checkout for that exact offer. */
export const GET: APIRoute = async ({ params, request }) => {
  const offer = Number(params.offer);
  const ua = request.headers.get('user-agent') ?? '';
  if (!isKey(params.key) || !Number.isInteger(offer) || offer < 1 || !ua || BOT.test(ua)) return to(`${SITE.url}/compare`);
  try {
    return to((await purchaseLink(params.key, offer)) ?? `${SITE.url}/compare`);
  } catch (e) {
    console.error('[go]', (e as Error).message);
    return to(`${SITE.url}/compare`);
  }
};
