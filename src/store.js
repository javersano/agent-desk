import { toWorks } from './works.js';

export const STORE_BASE = 'https://www.justinaversano.com';
const COLLECTIONS = ['/shop', '/imported-products'];
const CACHE_MS = 300_000;

export class StoreUnavailable extends Error {
  constructor(cause) {
    super('store_unavailable');
    this.code = 'store_unavailable';
    this.cause = cause;
  }
}

function withFormat(url) {
  const u = new URL(url);
  u.searchParams.set('format', 'json');
  return u.toString();
}

async function getJson(url, fetchImpl, timeoutMs) {
  const ctrl = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => { ctrl.abort(); reject(new Error('timeout')); }, timeoutMs);
  });
  try {
    const res = await Promise.race([
      fetchImpl(url, { signal: ctrl.signal, headers: { accept: 'application/json' } }),
      timeout,
    ]);
    if (!res.ok) throw new Error('http ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchStore({ fetchImpl = fetch, base = STORE_BASE, timeoutMs = 8000 } = {}) {
  const entries = [];
  try {
    for (const collection of COLLECTIONS) {
      let url = withFormat(base + collection);
      for (let page = 0; url && page < 25; page++) {
        const data = await getJson(url, fetchImpl, timeoutMs);
        for (const item of data.items || []) entries.push({ item, collection });
        const p = data.pagination;
        url = p && p.nextPage && p.nextPageUrl ? withFormat(new URL(p.nextPageUrl, base).toString()) : null;
      }
    }
  } catch (err) {
    throw new StoreUnavailable(err);
  }
  return entries;
}

let cache = null;
export async function getWorks({ fetchImpl, now = Date.now } = {}) {
  if (cache && now() - cache.at < CACHE_MS) return cache.works;
  const works = toWorks(await fetchStore(fetchImpl ? { fetchImpl } : {}));
  cache = { at: now(), works };
  return works;
}
export function _resetCache() { cache = null; }
