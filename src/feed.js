import { SITE } from './works.js';

const CATEGORY = { painting: 'Home & Garden > Decor > Artwork', film: 'Home & Garden > Decor > Artwork', set: 'Home & Garden > Decor > Artwork', book: 'Media > Books' };
const money = (n) => Number(n).toFixed(2) + ' USD';

export function toFeedRecord(work) {
  if (!work || !work.available || work.priceOnRequest || work.priceUsd == null) return null;
  const record = {
    item_id: work.sku,
    title: String(work.title).slice(0, 150),
    description: String(work.description || work.title).slice(0, 5000),
    url: work.url,
    brand: 'Justin Aversano',
    seller_name: 'Justin Aversano',
    seller_url: SITE,
    availability: 'in_stock',
    price: money(work.priceUsd),
    target_countries: ['US'],
    store_country: 'US',
    condition: 'new',
    product_category: CATEGORY[work.kind],
    accepts_returns: false,
  };
  if (work.image) record.image_url = work.image;
  if (work.kind === 'painting') {
    record.shipping_price = money(250);
    if (work.medium) record.material = work.medium;
  }
  return record;
}

export function toJsonl(works) {
  return works.map(toFeedRecord).filter(Boolean).map((r) => JSON.stringify(r)).join('\n') + '\n';
}
