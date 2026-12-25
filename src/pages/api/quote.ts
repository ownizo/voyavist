import type { APIRoute } from 'astro';
import { AtlasError } from '../../lib/atlas';
import { InputError, quote } from '../../lib/quotes';
import { json } from './_json';

export const prerender = false;

/** POST { residence, destinations[], start, end, ages[], type, cancellation, tripCost, sports, lang } → { key, offers[] } */
export const POST: APIRoute = async ({ request }) => {
  let a: any;
  try {
    a = await request.json();
  } catch {
    return json({ error: 'invalid', field: 'trip' }, 400);
  }
  try {
    const { key, offers } = await quote(a ?? {}, a?.lang === 'fr' ? 'fr' : 'en', 'web');
    return json({ key, offers });
  } catch (e) {
    if (e instanceof InputError) return json({ error: 'invalid', field: e.field }, 400);
    console.error('[quote]', (e as Error).message);
    if (e instanceof AtlasError && e.status === 400) return json({ error: 'invalid', field: 'trip' }, 400);
    return json({ error: 'unavailable' }, 502);
  }
};
