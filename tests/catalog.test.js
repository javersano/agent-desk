import { describe, it, expect } from 'vitest';
import { toWorks } from '../src/works.js';
import { fetchStore } from '../src/store.js';
import { catalogHandler } from '../netlify/functions/catalog.mjs';
import { feedHandler } from '../netlify/functions/feed.mjs';
import { stubFetch } from './helpers.js';

const load = async () => toWorks(await fetchStore({ fetchImpl: stubFetch() }));
const broken = async () => { const e = new Error('store_unavailable'); e.code = 'store_unavailable'; throw e; };
const get = (path, deps = { getWorks: load }) => catalogHandler(new Request('https://agents.example' + path), deps);

describe('catalog API', () => {
  it('lists every work with a count', async () => {
    const res = await get('/api/works');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.count).toBe(body.works.length);
    expect(body.count).toBe(7);
    expect(typeof body.updated).toBe('string');
    expect(res.headers.get('cache-control')).toBe('public, max-age=300');
  });
  it('filters by kind, max price and availability', async () => {
    const body = await (await get('/api/works?kind=painting&maxPrice=3500&available=true')).json();
    expect(body.works.map((w) => w.sku)).toEqual(['MOTU-16']);
  });
  it('finds a work by SKU, case-insensitively', async () => {
    const res = await get('/api/works/motu-17');
    expect(res.status).toBe(200);
    expect((await res.json()).sku).toBe('MOTU-17');
  });
  it('unknown SKU is a 404', async () => {
    const res = await get('/api/works/NOPE-1');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'not_found' });
  });
  it('catalog returns 503 when store fails', async () => {
    const res = await get('/api/works', { getWorks: broken });
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe('store_unavailable');
  });
  it('feed returns 503 when store fails', async () => {
    const res = await feedHandler(new Request('https://agents.example/feed.jsonl'), { getWorks: broken });
    expect(res.status).toBe(503);
  });
});
