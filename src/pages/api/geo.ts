import type { APIRoute } from 'astro';
import { COUNTRY_CODES } from '../../lib/countries';
import { json } from './_json';

export const prerender = false;

/** Visitor's country from Netlify, used to preselect the country of residence. Nothing is stored. */
export const GET: APIRoute = ({ request, locals }) => {
  const c = String((locals as any)?.netlify?.context?.geo?.country?.code ?? request.headers.get('x-country') ?? '').toUpperCase();
  return json({ country: COUNTRY_CODES.has(c) ? c : null });
};
