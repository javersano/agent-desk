import { describe, it, expect, beforeEach } from 'vitest';
import { fetchStore, getWorks, _resetCache } from '../src/store.js';
import { toWorks } from '../src/works.js';
import { stubFetch, hangingFetch, failingFetch } from './helpers.js';

describe('store reader', () => {
  beforeEach(() => _resetCache());
  it('follows pagination', async () => {
    const log = [];
    const entries = await fetchStore({ fetchImpl: stubFetch(log) });
    expect(entries.map((e) => e.item.id)).toEqual(['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'b1']);
    expect(entries.find((e) => e.item.id === 'b1').collection).toBe('/imported-products');
    expect(log.every((u) => u.includes('format=json'))).toBe(true);
    expect(log).toHaveLength(3);
  });
  it('fetchStore rejects on timeout', async () => {
    await expect(fetchStore({ fetchImpl: hangingFetch, timeoutMs: 10 })).rejects.toThrow('store_unavailable');
  });
  it('fetchStore rejects when the network fails', async () => {
    await expect(fetchStore({ fetchImpl: failingFetch })).rejects.toMatchObject({ code: 'store_unavailable' });
  });
  it('caches works for 300 seconds', async () => {
    const log = [];
    let t = 1000;
    await getWorks({ fetchImpl: stubFetch(log), now: () => t });
    t += 299_000;
    await getWorks({ fetchImpl: stubFetch(log), now: () => t });
    expect(log).toHaveLength(3);
    t += 2_000;
    await getWorks({ fetchImpl: stubFetch(log), now: () => t });
    expect(log).toHaveLength(6);
  });
});

describe('Work model', () => {
  const works = async () => toWorks(await fetchStore({ fetchImpl: stubFetch() }));
  it('maps a painting', async () => {
    const w = (await works()).find((x) => x.sku === 'MOTU-17');
    expect(w).toMatchObject({
      kind: 'painting', priceUsd: 5000, available: true, buy: 'checkout',
      title: 'Moments of the Unknown No. 17: A Beautiful Mystery',
      url: 'https://www.justinaversano.com/shop/motu-17-a-beautiful-mystery',
      nft: { chain: 'ethereum', contract: '0x0889fc20a728131f0d89b6a140e32229ecaf239b', tokenId: 17 },
      medium: 'Super 8 film, photography, artificial intelligence, acrylic and silkscreen on canvas, augmented reality, NFT',
      size: '30 × 40 in (76.2 × 101.6 cm)',
    });
    expect(w.image).toMatch(/moments-of-the-unknown-17\.jpg\?format=1500w$/);
    expect(w.description).not.toMatch(/<|>/);
    expect(w.description).toContain('Sintra, Portugal');
  });
  it('uses the imported-products path for imported paintings', async () => {
    const w = (await works()).find((x) => x.sku === 'MOTU-178');
    expect(w.url).toBe('https://www.justinaversano.com/imported-products/motu-178-the-last-place-we-were-ever-meant-to-be');
  });
  it('counts editions left', async () => {
    const w = (await works()).find((x) => x.sku === 'SQ6446457');
    expect(w).toMatchObject({ kind: 'film', available: true, editionsLeft: 1, priceUsd: 50000 });
  });
  it('reads legacy cents price', async () => {
    expect((await works()).find((x) => x.sku === 'MOTU-16').priceUsd).toBe(3500);
  });
  it('sold work is unavailable', async () => {
    const all = await works();
    expect(all.find((x) => x.sku === 'MOTU-178').available).toBe(false);
    expect(all.find((x) => x.sku === 'SQ3151278').available).toBe(false);
  });
  it('includes Present first and drops unknown products', async () => {
    const all = await works();
    expect(all[0]).toMatchObject({ sku: 'PRESENT', priceOnRequest: true, buy: 'inquiry', priceUsd: null });
    expect(all.find((x) => x.sku === 'GIFT')).toBeUndefined();
  });
  it('orders films, sets and books before paintings, paintings by number', async () => {
    const skus = (await works()).map((w) => w.sku);
    expect(skus).toEqual(['PRESENT', 'SQ6446457', 'SQ6051242', 'SQ3151278', 'MOTU-16', 'MOTU-17', 'MOTU-178']);
  });
  it('decodes entities in descriptions', async () => {
    expect((await works()).find((x) => x.sku === 'SQ6051242').description).toBe('A black and white portrait series & a deep dive into the tarot.');
  });
});
