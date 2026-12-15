import { discoveryDocs } from '../../src/discovery.js';

// The discovery documents: MCP server card, API catalog, OpenAPI, security.txt, registry key.
export function wellKnownHandler(req) {
  const url = new URL(req.url);
  const doc = discoveryDocs(url.origin)[url.pathname];
  if (!doc) return new Response('Not found\n', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  return new Response(doc[1], { headers: { 'content-type': doc[0] + '; charset=utf-8', 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*' } });
}
export default (req) => wellKnownHandler(req);
export const config = { path: ['/.well-known/*', '/openapi.json'] };
