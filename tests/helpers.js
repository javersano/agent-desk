import { readFileSync } from 'node:fs';
const load = (f) => JSON.parse(readFileSync(new URL('./fixtures/' + f, import.meta.url), 'utf8'));
export const pages = { shop1: load('shop-page1.json'), shop2: load('shop-page2.json'), imported: load('imported.json') };
export function stubFetch(log = []) {
  return async (url) => {
    log.push(url);
    const u = new URL(url);
    let body;
    if (u.pathname === '/shop' && u.searchParams.get('offset')) body = pages.shop2;
    else if (u.pathname === '/shop') body = pages.shop1;
    else if (u.pathname === '/imported-products') body = pages.imported;
    else return new Response('nope', { status: 404 });
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  };
}
export const failingFetch = async () => { throw new Error('network down'); };
export const hangingFetch = () => new Promise(() => {});
