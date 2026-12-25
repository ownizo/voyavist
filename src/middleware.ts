import { defineMiddleware } from 'astro:middleware';

const OPEN = new Set(['/mcp', '/api/webhooks/hellosafe']); // called by other servers
export const onRequest = defineMiddleware(({ request, url, isPrerendered }, next) => {
  if (isPrerendered || ['GET', 'HEAD', 'OPTIONS'].includes(request.method) || OPEN.has(url.pathname)) return next();
  if (request.headers.get('origin') !== url.origin) return new Response('Cross-site request refused', { status: 403 });
  return next();
});
