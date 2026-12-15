import { getWorks } from '../../src/store.js';
import { findProject } from '../../src/projects.js';
import { renderFull, renderProjectMarkdown, tokenEstimate } from '../../src/discovery.js';

const textHeaders = (type, body, storeDown) => ({
  'content-type': type + '; charset=utf-8',
  'cache-control': storeDown ? 'no-store' : 'public, max-age=300',
  'access-control-allow-origin': '*',
  'x-markdown-tokens': String(tokenEstimate(body)),
});

// /llms-full.txt and /index.md: the whole desk as markdown. /projects/{slug}.md: one project.
export async function discoveryHandler(req, { getWorks: load = getWorks } = {}) {
  const url = new URL(req.url);
  let works = [];
  let storeDown = false;
  try { works = await load(); } catch { storeDown = true; }
  if (url.pathname === '/llms-full.txt' || url.pathname === '/index.md') {
    const body = renderFull(url.origin, works, { storeDown });
    return new Response(body, { headers: textHeaders(url.pathname.endsWith('.md') ? 'text/markdown' : 'text/plain', body, storeDown) });
  }
  const m = /^\/projects\/([a-z0-9-]+)\.md$/.exec(url.pathname);
  const p = m && findProject(m[1]);
  if (!p) return new Response('Not found. Projects: /projects/{slug}.md\n', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const body = renderProjectMarkdown(p, works, url.origin);
  return new Response(body, { headers: textHeaders('text/markdown', body, storeDown) });
}
export default (req) => discoveryHandler(req);
export const config = { path: ['/llms-full.txt', '/index.md', '/projects/*'] };
