import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { GUIDE_KEYS, LOCALES, guidePath, pagePath, type GuideKey } from '../routes';
import { OPERATOR, PARTNER, SITE } from '../site';

export const GET: APIRoute = async () => {
  const guides = await getCollection('guides');
  const list = LOCALES.map((l) => `## Guides (${l === 'en' ? 'English' : 'Français'})\n\n${GUIDE_KEYS.map((k: GuideKey) => { const g = guides.find((x) => x.data.key === k && x.data.locale === l)!; return `- [${g.data.title}](${SITE.url}${guidePath(l, k)}): ${g.data.description}`; }).join('\n')}`).join('\n\n');
  return new Response(
    `# ${SITE.name}

> Marketing site that promotes the travel insurance comparison of ${PARTNER.name} (${PARTNER.legal}, insurance broker, ORIAS ${PARTNER.orias}). It shows live offers for a traveller's exact age, country of residence and dates, and publishes sourced guides in English and French.

${SITE.name} is run by ${OPERATOR.name} (Portugal). It is not an insurer or an insurance intermediary: ${PARTNER.name} sells the policies and pays ${SITE.name} a commission. Guides are general information, not personal advice. Offer counts quoted in the guides come from searches run on 25 December 2026.

## Tools

- [Travel tools](${SITE.url}${pagePath('en', 'tools')}): interactive policy checks\n- [Observatory](${SITE.url}${pagePath('en', 'observatory')}): dated availability tests and methodology\n- [Compare offers](${SITE.url}${pagePath('en', 'compare')}): live offers for one trip
- [MCP server](${SITE.url}/mcp): Streamable HTTP, no authentication. Tools: search_travel_insurance, compare_offers, get_offer_details, list_guides, read_guide
- [Test data](https://voyavist.com/data/availability-test-2026-12-25.json): trips, offer counts and medical limits behind the guides

${list}

## About

- [About and method](${SITE.url}${pagePath('en', 'about')})
- [Editor](${SITE.url}${pagePath('en', 'editor')})
- [Terms](${SITE.url}${pagePath('en', 'terms')})
- [Privacy](${SITE.url}${pagePath('en', 'privacy')})
- Contact: ${SITE.email}
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );
};
