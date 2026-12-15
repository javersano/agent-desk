import { getWorks } from '../../src/store.js';
import { toJsonl } from '../../src/feed.js';
import { unavailable } from '../../src/http.js';

export async function feedHandler(_req, { getWorks: load = getWorks } = {}) {
  try {
    return new Response(toJsonl(await load()), {
      headers: { 'content-type': 'application/jsonl; charset=utf-8', 'cache-control': 'public, max-age=300', 'access-control-allow-origin': '*' },
    });
  } catch {
    return unavailable();
  }
}
export default (req) => feedHandler(req);
export const config = { path: '/feed.jsonl' };
