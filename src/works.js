import { projectOf } from './projects.js';

export const SITE = 'https://www.justinaversano.com';
export const NFT_CONTRACT = '0x0889fc20a728131f0d89b6a140e32229ecaf239b';
export const PAINTING_MEDIUM = 'Super 8 film, photography, artificial intelligence, acrylic and silkscreen on canvas, augmented reality, NFT';
export const PAINTING_SIZE = '30 × 40 in (76.2 × 101.6 cm)';
export const INQUIRY_EMAIL = 'justin@justinaversano.com';

const KIND_BY_SKU = { SQ6303219: 'film', SQ6446457: 'film', SQ5332183: 'set', SQ6051242: 'book', SQ3151278: 'book' };
const MEDIUM_BY_SKU = {
  SQ6303219: '24-hour film with its projectors and metal frame',
  SQ6446457: 'One-minute film with Bård Ionson',
  SQ5332183: 'The complete set of 78 tarot scrolls, black ink on papyrus, edition 3 of 3',
  SQ6051242: 'Art book with a Polaroid tarot deck, edition of 1,000',
};
const ORDER = { present: 0, film: 1, set: 2, book: 3, painting: 4 };

export const PRESENT = Object.freeze({
  sku: 'PRESENT',
  kind: 'film',
  title: 'Present, Moments of the Unknown',
  priceUsd: null,
  priceOnRequest: true,
  available: true,
  editionsLeft: null,
  url: SITE + '/available-artwork',
  image: null,
  description: 'One-hour film from Moments of the Unknown, with its LED wall. Price on request: ' + INQUIRY_EMAIL + '.',
  medium: 'One-hour film with its LED wall',
  size: null,
  nft: null,
  buy: 'inquiry',
  project: 'moments-of-the-unknown',
});

const ENTITIES = { '&amp;': '&', '&nbsp;': ' ', '&quot;': '"', '&#39;': "'", '&rsquo;': '’', '&lsquo;': '‘', '&ldquo;': '“', '&rdquo;': '”', '&times;': '×', '&mdash;': '—', '&ndash;': '–' };
export function plainText(html) {
  return String(html || '')
    .replace(/<(br|\/p|\/li|\/h\d)\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e] ?? e)
    .replace(/\s+/g, ' ')
    .trim();
}

function variantPrice(v) {
  if (v && v.priceMoney && v.priceMoney.value != null) return Number(v.priceMoney.value);
  if (v && typeof v.price === 'number') return v.price / 100;
  return null;
}
const inStock = (v) => Boolean(v && (v.unlimited || v.qtyInStock > 0));

export function toWork({ item, collection }) {
  const variants = item.variants || [];
  const sku = (variants[0] || {}).sku || '';
  const painting = /^MOTU-(\d+)$/.exec(sku);
  const kind = painting ? 'painting' : KIND_BY_SKU[sku];
  if (!kind) return null;
  const live = variants.filter(inStock);
  const firstImage = item.items && item.items[0] && item.items[0].assetUrl;
  return {
    sku,
    kind,
    title: item.title,
    priceUsd: variantPrice(live[0] || variants[0]),
    priceOnRequest: false,
    available: live.length > 0,
    editionsLeft: variants.length > 1 ? live.length : null,
    url: SITE + collection + '/' + item.urlId,
    image: firstImage ? firstImage + '?format=1500w' : null,
    description: plainText(item.body || item.excerpt),
    medium: painting ? PAINTING_MEDIUM : MEDIUM_BY_SKU[sku] || null,
    size: painting ? PAINTING_SIZE : null,
    nft: painting ? { chain: 'ethereum', contract: NFT_CONTRACT, tokenId: Number(painting[1]) } : null,
    buy: 'checkout',
    project: projectOf(sku),
  };
}

const rank = (w) => (w.sku === 'PRESENT' ? ORDER.present : ORDER[w.kind]);
export function toWorks(entries) {
  const works = entries.map(toWork).filter(Boolean);
  works.push({ ...PRESENT });
  return works.sort((a, b) => rank(a) - rank(b) || (a.nft && b.nft ? a.nft.tokenId - b.nft.tokenId : 0));
}
