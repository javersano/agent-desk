import { getWorks } from '../../src/store.js';
import { json } from '../../src/http.js';
import { ARTIST, PROJECTS, CAREER, findProject, projectSummary, projectDetail } from '../../src/projects.js';

const brief = (w) => ({ sku: w.sku, kind: w.kind, title: w.title, priceUsd: w.priceUsd, priceOnRequest: w.priceOnRequest, url: w.url, image: w.image });

export async function projectsHandler(req, { getWorks: load = getWorks } = {}) {
  let works = [];
  let storeUnavailable = false;
  try { works = await load(); } catch { storeUnavailable = true; }
  const slug = decodeURIComponent(new URL(req.url).pathname.replace(/^\/api\/projects\/?/, ''));
  const extra = storeUnavailable ? { storeUnavailable: true } : {};
  const headers = storeUnavailable ? { 'cache-control': 'no-store' } : {};
  if (!slug) return json({ artist: ARTIST, career: CAREER, projects: PROJECTS.map((p) => projectSummary(p, works)), ...extra }, 200, headers);
  const p = findProject(slug);
  if (!p) return json({ error: 'not_found', projects: PROJECTS.map((x) => x.slug) }, 404);
  return json({ ...projectDetail(p, works, brief), ...extra }, 200, headers);
}
export default (req) => projectsHandler(req);
export const config = { path: ['/api/projects', '/api/projects/*'] };
