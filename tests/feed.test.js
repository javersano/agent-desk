import { describe, it, expect } from 'vitest';
import { toWorks } from '../src/works.js';
import { fetchStore } from '../src/store.js';
import { toFeedRecord, toJsonl } from '../src/feed.js';
import { stubFetch } from './helpers.js';

const works = async () => toWorks(await fetchStore({ fetchImpl: stubFetch() }));

describe('ChatGPT product feed', () => {
  it('maps an available painting', async () => {
    const r = toFeedRecord((await works()).find((w) => w.sku === 'MOTU-17'));
    expect(r).toMatchObject({
      item_id: 'MOTU-17', price: '5000.00 USD', availability: 'in_stock', shipping_price: '250.00 USD',
      brand: 'Justin Aversano', seller_name: 'Justin Aversano', seller_url: 'https://www.justinaversano.com',
      target_countries: ['US'], store_country: 'US', condition: 'new', accepts_returns: false,
      product_category: 'Home & Garden > Decor > Artwork',
      url: 'https://www.justinaversano.com/shop/motu-17-a-beautiful-mystery',
    });
    expect(r.image_url).toMatch(/^https:\/\//);
    expect(r.title.length).toBeLessThanOrEqual(150);
    expect(r.description.length).toBeLessThanOrEqual(5000);
  });
  it('skips price-on-request and sold works', async () => {
    const all = await works();
    expect(toFeedRecord(all.find((w) => w.sku === 'PRESENT'))).toBeNull();
    expect(toFeedRecord(all.find((w) => w.sku === 'MOTU-178'))).toBeNull();
  });
  it('books have no painting shipping price and a book category', async () => {
    const r = toFeedRecord((await works()).find((w) => w.sku === 'SQ6051242'));
    expect(r.shipping_price).toBeUndefined();
    expect(r.product_category).toBe('Media > Books');
    expect(r.price).toBe('100.00 USD');
  });
  it('writes one JSON object per line with a trailing newline', async () => {
    const out = toJsonl(await works());
    expect(out.endsWith('\n')).toBe(true);
    const lines = out.trim().split('\n').map((l) => JSON.parse(l));
    expect(lines.map((l) => l.item_id)).toEqual(['SQ6446457', 'SQ6051242', 'MOTU-16', 'MOTU-17']);
  });
  it('trims long titles and descriptions', () => {
    const r = toFeedRecord({ sku: 'X', kind: 'book', title: 'T'.repeat(400), description: 'D'.repeat(9000), priceUsd: 10, available: true, priceOnRequest: false, url: 'https://x', image: null });
    expect(r.title.length).toBe(150);
    expect(r.description.length).toBe(5000);
    expect(r.image_url).toBeUndefined();
  });
});
