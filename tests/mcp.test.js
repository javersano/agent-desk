import { describe, it, expect } from 'vitest';
import { toWorks } from '../src/works.js';
import { fetchStore } from '../src/store.js';
import { handleRpc, HOW_TO_BUY } from '../src/mcp.js';
import { mcpHandler } from '../netlify/functions/mcp.mjs';
import { stubFetch } from './helpers.js';

const deps = { getWorks: async () => toWorks(await fetchStore({ fetchImpl: stubFetch() })) };
const broken = { getWorks: async () => { throw new Error('store_unavailable'); } };
const rpc = (method, params, id = 1) => ({ jsonrpc: '2.0', id, method, params });
const call = (name, args, d = deps) => handleRpc(rpc('tools/call', { name, arguments: args }), d);
const parse = (res) => JSON.parse(res.result.content[0].text);

describe('MCP', () => {
  it('initialize negotiates the protocol version', async () => {
    const r = await handleRpc(rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } }), deps);
    expect(r.result.protocolVersion).toBe('2025-06-18');
    expect(r.result.capabilities.tools).toBeDefined();
    expect(r.result.serverInfo.name).toBe('justin-aversano-agent-desk');
    const r2 = await handleRpc(rpc('initialize', { protocolVersion: '1999-01-01' }), deps);
    expect(r2.result.protocolVersion).toBe('2025-11-25');
  });
  it('lists five tools with input schemas, the ideas first', async () => {
    const r = await handleRpc(rpc('tools/list', {}), deps);
    expect(r.result.tools.map((t) => t.name)).toEqual(['list_projects', 'get_project', 'list_works', 'get_work', 'how_to_buy']);
    for (const t of r.result.tools) expect(t.inputSchema.type).toBe('object');
  });
  it('list_works filters by kind and price', async () => {
    const r = await call('list_works', { kind: 'painting', max_price_usd: 3500 });
    expect(r.result.content[0].type).toBe('text');
    expect(parse(r).works.map((w) => w.sku)).toEqual(['MOTU-16']);
  });
  it('list_works hides sold works unless asked', async () => {
    expect(parse(await call('list_works', { kind: 'painting' })).works.map((w) => w.sku)).toEqual(['MOTU-16', 'MOTU-17']);
    expect(parse(await call('list_works', { kind: 'painting', available_only: false })).works).toHaveLength(3);
  });
  it('get_work returns the work, or an error for unknown SKUs', async () => {
    expect(parse(await call('get_work', { sku: 'motu-17' })).nft.tokenId).toBe(17);
    const r = await call('get_work', { sku: 'NOPE' });
    expect(r.result.isError).toBe(true);
  });
  it('initialize introduces the artist and the projects', async () => {
    const r = await handleRpc(rpc('initialize', { protocolVersion: '2025-06-18' }), deps);
    expect(r.result.instructions).toContain('list_projects');
    expect(r.result.instructions).toContain('the love and loss we carry');
  });
  it('list_projects returns the artist and six projects with themes', async () => {
    const body = parse(await call('list_projects', {}));
    expect(body.artist.name).toBe('Justin Aversano');
    expect(body.projects.map((p) => p.title)).toContain('Cognition');
    expect(body.projects.find((p) => p.slug === 'cognition').themes).toContain('grief');
  });
  it('get_project returns the statement and what is available from it', async () => {
    const body = parse(await call('get_project', { slug: 'moments-of-the-unknown' }));
    expect(body.statement.join(' ')).toContain('to see the light in other people');
    expect(body.works.map((w) => w.sku)).toEqual(['PRESENT', 'SQ6446457', 'MOTU-16', 'MOTU-17']);
    expect((await call('get_project', { slug: 'nope' })).result.isError).toBe(true);
  });
  it('get_project still answers when the store is down', async () => {
    const body = parse(await call('get_project', { slug: 'atlas' }, broken));
    expect(body.title).toBe('Atlas');
    expect(body.storeUnavailable).toBe(true);
  });
  it('list_works filters by project and names each work\'s project', async () => {
    const body = parse(await call('list_works', { project: 'smoke-and-mirrors' }));
    expect(body.works.map((w) => w.sku)).toEqual(['SQ6051242']);
    expect(body.works[0].project).toBe('smoke-and-mirrors');
  });
  it('how_to_buy returns the buying terms', async () => {
    const r = await call('how_to_buy', {});
    expect(r.result.content[0].text).toBe(HOW_TO_BUY);
    expect(HOW_TO_BUY).toContain('ETH at the US dollar price on the invoice date');
  });
  it('store failure is a tool error, not a crash', async () => {
    const r = await call('list_works', {}, broken);
    expect(r.result.isError).toBe(true);
    expect(r.result.content[0].text).toContain('store_unavailable');
  });
  it('notifications get no response; unknown methods get -32601', async () => {
    expect(await handleRpc({ jsonrpc: '2.0', method: 'notifications/initialized' }, deps)).toBeNull();
    expect((await handleRpc(rpc('nope/nope', {}), deps)).error.code).toBe(-32601);
    expect((await handleRpc(rpc('ping', {}), deps)).result).toEqual({});
  });
  it('unknown tool is an invalid-params error', async () => {
    expect((await call('drop_tables', {})).error.code).toBe(-32602);
  });
});

describe('MCP over HTTP', () => {
  const post = (body) => mcpHandler(new Request('https://agents.example/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify(body) }), deps);
  it('answers a single request with JSON', async () => {
    const res = await post(rpc('tools/list', {}));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/application\/json/);
    expect((await res.json()).result.tools).toHaveLength(5);
  });
  it('answers a batch, skipping notifications', async () => {
    const res = await post([rpc('ping', {}, 1), { jsonrpc: '2.0', method: 'notifications/initialized' }, rpc('tools/list', {}, 2)]);
    const body = await res.json();
    expect(body.map((r) => r.id)).toEqual([1, 2]);
  });
  it('a notification alone gets 202', async () => {
    const res = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
    expect(res.status).toBe(202);
  });
  it('bad JSON is a parse error', async () => {
    const res = await mcpHandler(new Request('https://agents.example/mcp', { method: 'POST', body: '{nope' }), deps);
    expect((await res.json()).error.code).toBe(-32700);
  });
  it('GET is 405', async () => {
    const res = await mcpHandler(new Request('https://agents.example/mcp'), deps);
    expect(res.status).toBe(405);
  });
  it('answers the browser CORS preflight so web-based MCP clients can connect', async () => {
    const res = await mcpHandler(new Request('https://agents.example/mcp', { method: 'OPTIONS', headers: { origin: 'https://inspector.example', 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type, mcp-protocol-version' } }), deps);
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect(res.headers.get('access-control-allow-methods')).toContain('POST');
    expect(res.headers.get('access-control-allow-headers')).toMatch(/content-type/i);
    expect(res.headers.get('access-control-allow-headers')).toMatch(/mcp-protocol-version/i);
  });
});
