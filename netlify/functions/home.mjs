import { getWorks } from '../../src/store.js';
import { renderHome } from '../../src/page.js';
import { renderFull, tokenEstimate } from '../../src/discovery.js';

// RFC 8288 links to the other ways of reading this page.
export const LINKS = [
  '</llms.txt>; rel="alternate"; type="text/plain"',
  '</index.md>; rel="alternate"; type="text/markdown"',
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"',
  '</.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"',
].join(', ');

const wantsMarkdown = (req) => /text\/markdown/i.test(req.headers.get('accept') || '');

export async function homeHandler(req, { getWorks: load = getWorks } = {}) {
  const origin = new URL(req.url).origin;
  let works = [];
  let storeDown = false;
  try { works = await load(); } catch { storeDown = true; }
  const common = { 'cache-control': storeDown ? 'no-store' : 'public, max-age=300', vary: 'Accept', link: LINKS };
  if (wantsMarkdown(req)) {
    const body = renderFull(origin, works, { storeDown });
    return new Response(body, { headers: { ...common, 'content-type': 'text/markdown; charset=utf-8', 'x-markdown-tokens': String(tokenEstimate(body)) } });
  }
  return new Response(renderHome(works, origin, { storeDown }), { headers: { ...common, 'content-type': 'text/html; charset=utf-8' } });
}
export default (req) => homeHandler(req);
export const config = { path: '/' };
