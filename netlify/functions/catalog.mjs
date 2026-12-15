import { getWorks } from '../../src/store.js';
import { json, unavailable } from '../../src/http.js';

export function filterWorks(works, { kind, maxPrice, available, project } = {}) {
  return works.filter((w) =>
    (!kind || w.kind === kind) &&
    (!project || w.project === project) &&
    (maxPrice == null || (w.priceUsd != null && w.priceUsd <= maxPrice)) &&
    (available == null || w.available === available));
}

export async function catalogHandler(req, { getWorks: load = getWorks } = {}) {
  let works;
  try { works = await load(); } catch { return unavailable(); }
  const url = new URL(req.url);
  const sku = decodeURIComponent(url.pathname.replace(/^\/api\/works\/?/, ''));
  if (sku) {
    const work = works.find((w) => w.sku.toLowerCase() === sku.toLowerCase());
    return work ? json(work) : json({ error: 'not_found' }, 404);
  }
  const q = url.searchParams;
  const maxPrice = q.has('maxPrice') ? Number(q.get('maxPrice')) : null;
  const available = q.has('available') ? q.get('available') === 'true' : null;
  const list = filterWorks(works, { kind: q.get('kind') || null, project: q.get('project') || null, maxPrice: Number.isFinite(maxPrice) ? maxPrice : null, available });
  return json({ updated: new Date().toISOString(), count: list.length, works: list });
}
export default (req) => catalogHandler(req);
export const config = { path: ['/api/works', '/api/works/*'] };
