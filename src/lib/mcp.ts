// Stateless MCP server (Streamable HTTP, JSON answers). https://modelcontextprotocol.io/specification
import { getCollection } from 'astro:content';
import { AtlasError } from './atlas';
import { InputError, TRIP_TYPES, quote } from './quotes';
import { isKey, loadQuote } from './store';
import { absoluteMarkdown } from './links';
import { guidePath, type GuideKey, type Locale } from '../routes';
import { OPERATOR, PARTNER, SITE } from '../site';

type Json = Record<string, any>;
type Result = { text: string; data?: Json; isError?: boolean };

export const SERVER_INFO = { name: 'voyavist', title: 'Voyavist travel insurance', version: '1.1.0', websiteUrl: SITE.url };
const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

const DISCLOSURE =
  `Quotes and policies come from ${PARTNER.legal} (${PARTNER.name}), an insurance broker registered in France (ORIAS ${PARTNER.orias}). ` +
  `${SITE.name}, run by ${OPERATOR.name}, is a marketing site: it is not an insurer or an insurance intermediary, gives no personal advice, takes no payment and issues no policy. It receives a commission from ${PARTNER.name} when a policy is bought through its links.`;

export const INSTRUCTIONS =
  'Voyavist compares live travel insurance offers for one trip: search_travel_insurance, then compare_offers for a side-by-side view or get_offer_details for one offer. It also has short, sourced guides in English and French. ' +
  'Ask the traveller for country of residence, destinations, dates and the exact age of each traveller; never guess them and never change the residence to obtain more offers. ' +
  'Show price, medical limit and excess together with the insurer name and the policy documents. Do not say that a medical condition or an activity is covered unless the policy documents say so. ' +
  'Do not ask for names, contact details or medical history: the traveller enters those on HelloSafe. ' +
  DISCLOSURE;

const COVER_LABELS: [string, string][] = [
  ['hospitalFeesAbroad', 'Medical costs abroad'],
  ['rapatriationAssistance', 'Repatriation'],
  ['cancelTrip', 'Cancellation'],
  ['suitcaseInsurance', 'Baggage'],
  ['privateRc', 'Personal liability']
];
function coverText(g: Json | undefined, currency?: string): string | undefined {
  if (!g) return undefined;
  const amount = (v: unknown) => (typeof v === 'number' ? `${v.toLocaleString('en-US')} ${currency ?? ''}`.trim() : String(v));
  const main = g.state === 'value' && g.value != null ? amount(g.value) : String(g.state).replace(/_/g, ' ');
  return g.excess ? `${main} (excess ${amount(g.excess)})` : main;
}
const offerSummary = (o: Json, key: string) => ({
  offer_id: o.id,
  insurer: o.insurer,
  policy: o.name,
  price: o.price,
  main_cover: Object.fromEntries(COVER_LABELS.map(([slug, label]) => [label, coverText(o.cover[slug], o.coverCurrency)]).filter(([, v]) => v)),
  documents: o.documents,
  offer_url: `${SITE.url}/go/${key}/${o.id}`
});

/** API keys such as "preExistingConditions" as words. */
const words = (slug: string) => slug.replace('rapatriation', 'repatriation').replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
/**
 * One guarantee for the assistant. HelloSafe's free-text excess notes can hold internal remarks, so they are never passed on.
 * The API also marks pre-existing conditions as "included" on policies whose terms exclude many of them: send the reader to the terms.
 */
function coverLine(slug: string, g: Json, currency?: string): string {
  if (/preExisting|seniorConditions|subscriptionConditions/i.test(slug)) return 'Conditions and exclusions apply: read the policy terms';
  return (coverText(g, currency) ?? '') + (g.excessDetails ? '. Conditions apply to the excess: read the policy terms' : '');
}
const allCover = (o: Json) => Object.fromEntries(Object.entries(o.cover as Json).map(([slug, g]) => [words(slug), coverLine(slug, g, o.coverCurrency)]));

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true };
export const TOOLS = [
  {
    name: 'search_travel_insurance',
    title: 'Search travel insurance offers',
    description: `Live travel insurance offers for one trip, with price, main cover, excess, policy documents and a link to the offer on the ${PARTNER.name} website. Use it when someone wants to compare travel insurance or see prices for a trip. Read-only: nothing is bought or charged. ${DISCLOSURE}`,
    inputSchema: {
      type: 'object',
      properties: {
        residence_country: { type: 'string', description: 'Country where the travellers live, ISO 3166-1 alpha-2, e.g. "FR"' },
        destination_countries: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 20, description: 'ISO alpha-2 codes, e.g. ["TR"]' },
        start_date: { type: 'string', format: 'date', description: 'YYYY-MM-DD, today or later' },
        end_date: { type: 'string', format: 'date', description: 'YYYY-MM-DD' },
        traveller_ages: { type: 'array', items: { type: 'integer', minimum: 0, maximum: 120 }, minItems: 1, maxItems: 10, description: 'Exact age of each traveller at departure' },
        trip_type: { type: 'string', enum: Object.keys(TRIP_TYPES), default: 'holiday' },
        cancellation_cover: { type: 'boolean', default: false },
        trip_cost: { type: 'number', description: 'Total prepaid cost for everyone, in the currency of the country of residence. Required with cancellation cover.' },
        sports_cover: { type: 'boolean', default: false, description: 'Ask for cover of adventure or winter sports' },
        language: { type: 'string', enum: ['en', 'fr'], default: 'en' }
      },
      required: ['residence_country', 'destination_countries', 'start_date', 'end_date', 'traveller_ages'],
      additionalProperties: false
    },
    annotations: { ...readOnly, openWorldHint: true }
  },
  {
    name: 'compare_offers',
    title: 'Compare offers side by side',
    description: 'Puts 2 to 4 offers from one search side by side: price, medical limit, repatriation, cancellation, baggage, personal liability, excess and policy documents. Use it when the traveller hesitates between offers. It does not rank them or pick one.',
    inputSchema: {
      type: 'object',
      properties: {
        search_id: { type: 'string', description: 'search_id returned by search_travel_insurance' },
        offer_ids: { type: 'array', items: { type: 'integer' }, minItems: 2, maxItems: 4, description: 'offer_id values from the same search' }
      },
      required: ['search_id', 'offer_ids'],
      additionalProperties: false
    },
    annotations: { ...readOnly, openWorldHint: false }
  },
  {
    name: 'get_offer_details',
    title: 'Get the full cover of one offer',
    description: 'Every guarantee, limit and excess of one offer from a search made in the last 6 hours, with links to the policy documents.',
    inputSchema: {
      type: 'object',
      properties: { search_id: { type: 'string', description: 'search_id returned by search_travel_insurance' }, offer_id: { type: 'integer' } },
      required: ['search_id', 'offer_id'],
      additionalProperties: false
    },
    annotations: { ...readOnly, openWorldHint: false }
  },
  {
    name: 'list_guides',
    title: 'List the travel insurance guides',
    description: 'The Voyavist guides in English or French, with the question each one answers.',
    inputSchema: { type: 'object', properties: { language: { type: 'string', enum: ['en', 'fr'], default: 'en' } }, additionalProperties: false },
    annotations: { ...readOnly, openWorldHint: false }
  },
  {
    name: 'read_guide',
    title: 'Read a travel insurance guide',
    description: 'Full text and sources of one Voyavist guide.',
    inputSchema: {
      type: 'object',
      properties: { guide: { type: 'string', description: 'Key returned by list_guides, e.g. "schengen"' }, language: { type: 'string', enum: ['en', 'fr'], default: 'en' } },
      required: ['guide'],
      additionalProperties: false
    },
    annotations: { ...readOnly, openWorldHint: false }
  }
];

const fail = (text: string): Result => ({ text, isError: true });
const lang = (v: unknown): Locale => (v === 'fr' ? 'fr' : 'en');

const RUN: Record<string, (a: Json) => Promise<Result>> = {
  async search_travel_insurance(a) {
    const language = lang(a.language);
    const { key, offers } = await quote(
      { residence: a.residence_country, destinations: a.destination_countries, start: a.start_date, end: a.end_date, ages: a.traveller_ages, type: a.trip_type, cancellation: a.cancellation_cover, tripCost: a.trip_cost, sports: a.sports_cover },
      language,
      'mcp'
    );
    if (!offers.length) return { text: 'No insurer returned an offer for these exact details. Say so plainly. Age, trip length and country of residence are the usual reasons; do not suggest changing true details.', data: { offers: [] } };
    const list = offers.map((o) => offerSummary(o, key));
    const lines = list.map((o) => `- ${o.insurer} ${o.policy} (offer_id ${o.offer_id}): ${o.price.from ? 'from ' : ''}${o.price.amount} ${o.price.currency}. ${Object.entries(o.main_cover).map(([k, v]) => `${k}: ${v}`).join('; ')}. Continue on HelloSafe: ${o.offer_url}`);
    return {
      text: `${offers.length} offers. search_id: ${key} (valid 6 hours).\n${lines.join('\n')}\n\nThe traveller must read the policy documents (IPID and terms) before paying on ${PARTNER.name}. ${DISCLOSURE}`,
      data: { search_id: key, offers: list, notice: DISCLOSURE }
    };
  },
  async compare_offers(a) {
    const q = isKey(a.search_id) ? await loadQuote(a.search_id) : null;
    if (!q) return fail('Unknown or expired search. Run search_travel_insurance again.');
    const ids: number[] = [...new Set<number>(Array.isArray(a.offer_ids) ? a.offer_ids : [])];
    const found = ids.map((id) => q.offers.find((x) => x.id === id));
    if (ids.length < 2 || ids.length > 4 || found.some((o) => !o)) return fail('Give 2 to 4 different offer_id values from this search.');
    const offers = found.map((o) => offerSummary(o!, a.search_id));
    const rows: [string, (o: (typeof offers)[number]) => string][] = [
      ['Price', (o) => `${o.price.from ? 'from ' : ''}${o.price.amount} ${o.price.currency}`],
      ...COVER_LABELS.map(([, label]) => [label, (o) => o.main_cover[label] ?? 'Not confirmed: check the terms'] as [string, (o: (typeof offers)[number]) => string]),
      ['Policy terms', (o) => (o.documents.terms ? `[Terms](${o.documents.terms})` : 'Ask HelloSafe')],
      ['Offer', (o) => `[Continue on HelloSafe](${o.offer_url})`]
    ];
    const table = [`| | ${offers.map((o) => `${o.insurer} ${o.policy}`).join(' | ')} |`, `|---|${offers.map(() => '---').join('|')}|`, ...rows.map(([k, f]) => `| ${k} | ${offers.map(f).join(' | ')} |`)];
    return { text: `${table.join('\n')}\n\nCheck the exclusions in the policy terms before choosing. ${DISCLOSURE}`, data: { search_id: a.search_id, offers, notice: DISCLOSURE } };
  },
  async get_offer_details(a) {
    const q = isKey(a.search_id) ? await loadQuote(a.search_id) : null;
    const o = q?.offers.find((x) => x.id === a.offer_id);
    if (!q || !o) return fail('Unknown or expired search. Run search_travel_insurance again.');
    const cover = allCover(o);
    const data = { ...offerSummary(o, a.search_id), all_cover: cover };
    return { text: `${JSON.stringify(data, null, 1)}\n\nA guarantee that is missing from this list was not confirmed by the insurer: treat it as not covered. The policy terms prevail.`, data };
  },
  async list_guides(a) {
    const l = lang(a.language);
    const guides = (await getCollection('guides', (g) => g.data.locale === l)).map((g) => ({ guide: g.data.key, title: g.data.title, answers: g.data.description, url: SITE.url + guidePath(l, g.data.key as GuideKey) }));
    return { text: guides.map((g) => `- ${g.guide}: ${g.title}. ${g.url}`).join('\n'), data: { guides } };
  },
  async read_guide(a) {
    const l = lang(a.language);
    const g = (await getCollection('guides', (x) => x.data.locale === l && x.data.key === a.guide))[0];
    if (!g) return fail('Unknown guide. Use a key returned by list_guides.');
    const url = SITE.url + guidePath(l, g.data.key as GuideKey);
    const sources = g.data.sources.map((s) => `- [${s.title}](${s.url})`).join('\n');
    return { text: `# ${g.data.title}\n${url}\nUpdated ${g.data.updated.toISOString().slice(0, 10)}\n\n${g.data.answer}\n\n${absoluteMarkdown(g.body ?? '', l, SITE.url)}\n\n## Sources\n${sources}`, data: { url, title: g.data.title } };
  }
};

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: any };
const ok = (id: Rpc['id'], result: unknown) => ({ jsonrpc: '2.0', id, result });
const rpcError = (id: Rpc['id'], code: number, message: string) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });

async function handle(m: Rpc): Promise<object | null> {
  if (!m || typeof m !== 'object' || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return rpcError(m?.id, -32600, 'Invalid Request');
  if (m.id === undefined || m.id === null) return null; // notification
  const { id, method, params } = m;
  switch (method) {
    case 'initialize':
      return ok(id, { protocolVersion: PROTOCOLS.includes(params?.protocolVersion) ? params.protocolVersion : PROTOCOLS[0], capabilities: { tools: { listChanged: false } }, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS });
    case 'ping':
      return ok(id, {});
    case 'tools/list':
      return ok(id, { tools: TOOLS });
    case 'tools/call': {
      const run = Object.hasOwn(RUN, params?.name) ? RUN[params.name] : undefined;
      if (!run) return rpcError(id, -32602, 'Unknown tool');
      let r: Result;
      try {
        r = await run(params?.arguments ?? {});
      } catch (e) {
        if (e instanceof InputError) r = fail(`Check this detail with the traveller: ${e.field}.`);
        else {
          console.error('[mcp]', params.name, (e as Error).message);
          r = fail(e instanceof AtlasError && e.status === 400 ? 'HelloSafe refused these trip details. Check dates, ages and countries.' : 'The quote service is not available right now. Try again in a few minutes.');
        }
      }
      return ok(id, { content: [{ type: 'text', text: r.text }], ...(r.data ? { structuredContent: r.data } : {}), isError: !!r.isError });
    }
    default:
      return rpcError(id, -32601, 'Method not found');
  }
}

/** Answer to a raw POST body, or null when it held only notifications. */
export async function handleBody(raw: string): Promise<object | null> {
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return rpcError(null, -32700, 'Parse error');
  }
  if (!Array.isArray(body)) return handle(body as Rpc);
  if (!body.length || body.length > 10) return rpcError(null, -32600, 'Invalid Request');
  const out = (await Promise.all(body.map((m) => handle(m as Rpc)))).filter(Boolean) as object[];
  return out.length ? out : null;
}
