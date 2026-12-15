import { renderLlms } from '../../src/page.js';
export default (req) => new Response(renderLlms(new URL(req.url).origin), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
export const config = { path: '/llms.txt' };
