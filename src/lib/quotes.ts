// Quotes and purchase links, shared by the comparison form and the MCP server.
import { randomBytes } from 'node:crypto';
import { AtlasError, atlasPost } from './atlas.ts';
import { COUNTRY_CODES } from './countries.ts';
import { LINK_TTL, loadLink, loadQuote, newKey, saveLink, saveQuote } from './store.ts';

type Json = Record<string, any>;

/** Trip types offered on the site → HelloSafe intents. */
export const TRIP_TYPES: Record<string, string> = {
  holiday: 'forTourism',
  annual: 'annual',
  schengen: 'schengenArea',
  cancellation: 'cancellation',
  working_holiday: 'whv',
  study: 'studyInternship',
  cruise: 'cruise',
  mountain: 'mountainTrip',
  nomad: 'digitalNomad'
};
const CURRENCY: Record<string, string> = { GB: 'GBP', US: 'USD', CA: 'CAD', AU: 'AUD', NZ: 'NZD', CH: 'CHF', LI: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON', SG: 'SGD', HK: 'HKD', JP: 'JPY', IN: 'INR', BR: 'BRL', MX: 'MXN', ZA: 'ZAR', AE: 'AED', IL: 'ILS', TR: 'TRY' };
export const currencyFor = (residence: string) => CURRENCY[residence] ?? 'EUR';

/** Cover lines shown on each offer, in this order. */
export const COVER_LINES = ['hospitalFeesAbroad', 'rapatriationAssistance', 'cancelTrip', 'suitcaseInsurance', 'privateRc'] as const;

export class InputError extends Error {
  readonly field: string;
  constructor(field: string, message = `Invalid ${field}`) {
    super(message);
    this.field = field;
  }
}

const isDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const code = (v: unknown) => (typeof v === 'string' ? v.trim().toUpperCase() : '');

export function buildTrip(a: Json, now = Date.now()): Json {
  const residence = code(a.residence);
  if (!COUNTRY_CODES.has(residence)) throw new InputError('residence');
  const destinations = [...new Set((Array.isArray(a.destinations) ? a.destinations : []).map(code))];
  if (!destinations.length || destinations.length > 20 || destinations.some((c) => !COUNTRY_CODES.has(c))) throw new InputError('destinations');
  const earliest = new Date(now - 12 * 3600_000).toISOString().slice(0, 10); // still "today" somewhere west of UTC
  if (!isDate(a.start) || a.start < earliest) throw new InputError('start');
  if (!isDate(a.end) || a.end < a.start) throw new InputError('end');
  const ages = Array.isArray(a.ages) ? a.ages : [];
  if (!ages.length || ages.length > 10 || ages.some((n) => !Number.isInteger(n) || n < 0 || n > 120)) throw new InputError('ages');
  const type = typeof a.type === 'string' && Object.hasOwn(TRIP_TYPES, a.type) ? a.type : 'holiday';
  const cancellation = a.cancellation === true || type === 'cancellation';
  const tripCost = Number(a.tripCost);
  if (cancellation && !(Number.isFinite(tripCost) && tripCost > 0)) throw new InputError('tripCost');
  return {
    intent: TRIP_TYPES[type],
    startDate: a.start,
    endDate: a.end,
    countryResidence: residence,
    arrivalCountries: destinations,
    travellers: ages.map((age: number) => ({ age })),
    currency: currencyFor(residence),
    shouldCoverCancellation: cancellation,
    shouldCoverExtremeSports: a.sports === true,
    isAnnual: type === 'annual',
    ...(cancellation ? { tripPrice: Math.round(tripCost) } : {})
  };
}

/** Only the fields we show, always with the insurer's name and documents (HelloSafe display rules). */
export function shapeOffer(o: Json): Json {
  const cover: Json = {};
  for (const [slug, g] of Object.entries((o.guarantees ?? {}) as Json)) {
    if (!g?.state || g.state === 'not_available') continue;
    cover[slug] = { state: g.state, ...(g.value != null ? { value: g.value } : {}), ...(g.franchise != null ? { excess: g.franchise } : {}), ...(g.franchiseDetails ? { excessDetails: g.franchiseDetails } : {}) };
  }
  return {
    id: o.id,
    position: o.position,
    name: o.name ?? o.plan,
    insurer: o.insurer?.name,
    price: { amount: o.price.amount, currency: o.price.currency, from: !!o.price.isStartingPrice, period: o.price.period },
    coverCurrency: o.guaranteeCurrency,
    cover,
    documents: { ipid: o.documents?.ipidUrl, terms: o.documents?.cgvUrl }
  };
}

export async function quote(input: Json, language: 'en' | 'fr' | string, channel: 'web' | 'mcp') {
  const trip = buildTrip(input);
  const data = await atlasPost('/api/v1/travel/quotes', { trip, language });
  const offers = ((data.offers ?? []) as Json[]).filter((o) => o.price?.amount != null).map(shapeOffer).sort((a, b) => (a.position ?? 999) - (b.position ?? 999));
  const key = newKey();
  if (offers.length) await saveQuote(key, { createdAt: Date.now(), channel, sessionId: data.sessionId, trip, language, offers });
  return { key, mode: data.mode as string, trip, offers, expiresAt: data.quote?.expiresAt ?? null };
}

/** HelloSafe purchase link for one offer of a saved quote; null once the quote has expired. */
export async function purchaseLink(key: string, offerId: number): Promise<string | null> {
  const known = await loadLink(key, offerId);
  if (known) return known.url;
  const q = await loadQuote(key);
  if (!q || !q.offers.some((o) => o.id === offerId)) return null;
  const clickRef = `voyavist:${q.channel}:${randomBytes(6).toString('hex')}`; // comes back in the sales webhook; no personal data
  const data = await atlasPost('/api/v1/travel/links', { sessionId: q.sessionId, trip: q.trip, language: q.language, offerId, clickRef });
  if (typeof data.url !== 'string' || !isHelloSafe(data.url)) throw new AtlasError(502, 'BAD_URL');
  const now = Date.now();
  const theirs = Date.parse(data.expiresAt ?? '');
  await saveLink(key, offerId, { createdAt: now, expiresAt: Math.min(Number.isNaN(theirs) ? Infinity : theirs, now + LINK_TTL), url: data.url });
  return data.url;
}

export function isHelloSafe(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && (u.hostname === 'hellosafe.com' || u.hostname.endsWith('.hellosafe.com'));
  } catch {
    return false;
  }
}

/** The Atlas link redirects to the checkout and drops extra parameters, so follow it here and ask the checkout itself for its embedded layout. */
export async function embeddedCheckout(url: string): Promise<string> {
  let current = url;
  try {
    for (let hop = 0; hop < 4 && new URL(current).hostname === 'atlas.hellosafe.com'; hop++) {
      const res = await fetch(current, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
      const next = res.headers.get('location');
      if (!next) break;
      const target = new URL(next, current).toString();
      if (!isHelloSafe(target)) break;
      current = target;
    }
  } catch (e) {
    console.error('[checkout] redirect not resolved', (e as Error).message);
  }
  const u = new URL(current);
  u.searchParams.set('embed', '1');
  return u.toString();
}
