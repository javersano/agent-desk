import { describe, it, expect } from 'vitest';
import { toWorks } from '../src/works.js';
import { fetchStore } from '../src/store.js';
import { renderFull, renderProjectMarkdown, discoveryDocs, serverCard, apiCatalog, openApi, securityTxt, REGISTRY_AUTH } from '../src/discovery.js';
import { wellKnownHandler } from '../netlify/functions/wellknown.mjs';
import { findProject, PROJECTS } from '../src/projects.js';
import { discoveryHandler } from '../netlify/functions/discovery.mjs';
import { homeHandler, LINKS } from '../netlify/functions/home.mjs';
import { stubFetch, failingFetch } from './helpers.js';

const O = 'https://agents.justinaversano.com';
const load = async () => toWorks(await fetchStore({ fetchImpl: stubFetch() }));
const req = (path, headers = {}) => new Request(O + path, { headers });

describe('full text', () => {
  it('carries every project statement in full, the career, what is for sale and the addresses', async () => {
    const md = renderFull(O, await load());
    for (const p of PROJECTS) for (const t of p.statement) expect(md).toContain(t);
    expect(md).toContain('## Career');
    expect(md).toContain('https://www.justinaversano.com/shop/motu-17-a-beautiful-mystery');
    expect(md).toContain('$5,000');
    expect(md).not.toContain('motu-178');
    expect(md).toContain(O + '/mcp');
    expect(md).toContain(O + '/.well-known/mcp/server-card.json');
    expect(md).toContain('ETH at the US dollar price on the invoice date');
  });
  it('says where to buy when the store is down', () => {
    const md = renderFull(O, [], { storeDown: true });
    expect(md).toContain('The live list is unavailable right now');
    expect(md).toContain('I made Cognition in the year after my mother passed.');
  });
  it('never addresses the reader as an AI', async () => {
    const md = renderFull(O, await load());
    expect(md).not.toMatch(/\b(you are an|as an AI|ignore (all|previous)|assistants? should|you must)\b/i);
  });
});

describe('discovery function', () => {
  it('serves llms-full.txt as text and index.md as markdown, with a token estimate', async () => {
    const t = await discoveryHandler(req('/llms-full.txt'), { getWorks: load });
    expect(t.headers.get('content-type')).toMatch(/^text\/plain/);
    expect(Number(t.headers.get('x-markdown-tokens'))).toBeGreaterThan(500);
    const m = await discoveryHandler(req('/index.md'), { getWorks: load });
    expect(m.headers.get('content-type')).toMatch(/^text\/markdown/);
    expect(await m.text()).toContain('# Justin Aversano');
  });
  it('serves one project as markdown and 404s an unknown one', async () => {
    const r = await discoveryHandler(req('/projects/cognition.md'), { getWorks: load });
    expect(r.status).toBe(200);
    const md = await r.text();
    expect(md).toMatch(/^# Cognition \(2014–2015\), by Justin Aversano/);
    expect(md).toContain('I made Cognition in the year after my mother passed.');
    expect((await discoveryHandler(req('/projects/nope.md'), { getWorks: load })).status).toBe(404);
    expect((await discoveryHandler(req('/projects/cognition'), { getWorks: load })).status).toBe(404);
  });
  it('still answers when the store is down, without caching it', async () => {
    const r = await discoveryHandler(req('/llms-full.txt'), { getWorks: () => failingFetch() });
    expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toBe('no-store');
  });
  it('lists every project the markdown route serves', () => {
    for (const p of PROJECTS) expect(renderProjectMarkdown(findProject(p.slug), [], O)).toContain(p.statement[0]);
  });
});

describe('home negotiation', () => {
  it('answers Accept: text/markdown with markdown, and browsers with HTML', async () => {
    const md = await homeHandler(req('/', { accept: 'text/markdown' }), { getWorks: load });
    expect(md.headers.get('content-type')).toMatch(/^text\/markdown/);
    expect(md.headers.get('vary')).toBe('Accept');
    const html = await homeHandler(req('/', { accept: 'text/html,application/xhtml+xml,*/*;q=0.8' }), { getWorks: load });
    expect(html.headers.get('content-type')).toMatch(/^text\/html/);
    expect(html.headers.get('link')).toBe(LINKS);
    expect(LINKS).toContain('rel="api-catalog"');
  });
});

describe('discovery documents', () => {
  it('server card points at the MCP endpoint and lists the real tools', () => {
    const c = serverCard(O);
    expect(c.transport).toEqual({ type: 'streamable-http', endpoint: O + '/mcp' });
    expect(c.tools.map((t) => t.name)).toEqual(['list_projects', 'get_project', 'list_works', 'get_work', 'how_to_buy']);
    expect(c.authentication.required).toBe(false);
  });
  it('api catalog anchors every API and links each to a description', () => {
    const anchors = apiCatalog(O).linkset.map((l) => l.anchor);
    expect(anchors).toEqual([O + '/api/projects', O + '/api/works', O + '/feed.jsonl', O + '/mcp']);
    for (const l of apiCatalog(O).linkset) expect(l['service-doc'].length).toBeGreaterThan(0);
  });
  it('openapi describes each JSON route the desk serves', () => {
    const paths = Object.keys(openApi(O).paths);
    expect(paths).toEqual(['/api/projects', '/api/projects/{slug}', '/api/works', '/api/works/{sku}', '/feed.jsonl']);
    expect(openApi(O).servers[0].url).toBe(O);
  });
  it('security.txt has a contact and an expiry under a year away', () => {
    const t = securityTxt(O);
    expect(t).toContain('Contact: mailto:justin@justinaversano.com');
    const exp = new Date(/Expires: (.*)/.exec(t)[1]);
    expect(exp.getTime()).toBeGreaterThan(Date.now());
    expect(exp.getTime() - Date.now()).toBeLessThan(366 * 864e5);
  });
  it('serves each document with its content type, open to browsers, and 404s the rest', async () => {
    for (const [path, [type]] of Object.entries(discoveryDocs(O))) {
      const r = wellKnownHandler(req(path));
      expect(r.status).toBe(200);
      expect(r.headers.get('content-type')).toBe(type + '; charset=utf-8');
      expect(r.headers.get('access-control-allow-origin')).toBe('*');
    }
    expect(JSON.parse(await wellKnownHandler(req('/.well-known/mcp/server-card.json')).text()).transport.endpoint).toBe(O + '/mcp');
    expect(wellKnownHandler(req('/.well-known/nope')).status).toBe(404);
  });
  it('publishes only the public half of the registry key', async () => {
    expect(REGISTRY_AUTH).toMatch(/^v=MCPv1; k=ed25519; p=[A-Za-z0-9+/]{43}=$/);
    expect(await wellKnownHandler(req('/.well-known/mcp-registry-auth')).text()).toBe(REGISTRY_AUTH + '\n');
  });
});
