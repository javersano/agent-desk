const CACHE = 'public, max-age=300';
export function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': status === 200 ? CACHE : 'no-store', 'access-control-allow-origin': '*', ...extra },
  });
}
export const unavailable = () => json({ error: 'store_unavailable', message: 'The store could not be reached. Try again shortly.' }, 503);
