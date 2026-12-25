import type { APIRoute } from 'astro';
import { SERVER_INFO, TOOLS, handleBody } from '../lib/mcp';

export const prerender = false;

const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID, Authorization',
  'X-Robots-Tag': 'noindex',
  'Cache-Control': 'no-store'
};
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...HEADERS, 'Content-Type': 'application/json; charset=utf-8' } });

export const OPTIONS: APIRoute = () => new Response(null, { status: 204, headers: HEADERS });
export const DELETE: APIRoute = () => new Response(null, { status: 405, headers: { ...HEADERS, Allow: 'GET, POST, OPTIONS' } }); // stateless: no session to end

export const POST: APIRoute = async ({ request }) => {
  const raw = await request.text();
  if (raw.length > 50_000) return new Response('Payload too large', { status: 413, headers: HEADERS });
  const answer = await handleBody(raw);
  return answer ? reply(answer) : new Response(null, { status: 202, headers: HEADERS });
};

export const GET: APIRoute = ({ request }) => {
  const accept = request.headers.get('accept') ?? '';
  if (accept.includes('text/event-stream')) return new Response('No event stream here; use POST.', { status: 405, headers: { ...HEADERS, Allow: 'POST, OPTIONS' } });
  if (accept.includes('text/html')) return new Response(null, { status: 302, headers: { ...HEADERS, Location: '/about#ai-assistants' } });
  return reply({ ...SERVER_INFO, transport: 'streamable-http', endpoint: 'https://voyavist.com/mcp', authentication: 'none', tools: TOOLS.map(({ name, title, description }) => ({ name, title, description })) });
};
