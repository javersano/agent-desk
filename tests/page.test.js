import { describe, it, expect } from 'vitest';
import { toWorks } from '../src/works.js';
import { fetchStore } from '../src/store.js';
import { renderHome, renderLlms } from '../src/page.js';
import { homeHandler } from '../netlify/functions/home.mjs';
import { stubFetch } from './helpers.js';

const load = async () => toWorks(await fetchStore({ fetchImpl: stubFetch() }));

describe('landing page', () => {
  it('lists available works with prices and links, and the endpoints', async () => {
    const html = renderHome(await load(), 'https://agents.justinaversano.com');
    expect(html).toContain('<h1');
    expect(html).toContain('https://agents.justinaversano.com/mcp');
    expect(html).toContain('/api/works');
    expect(html).toContain('/feed.jsonl');
    expect(html).toContain('href="https://www.justinaversano.com/shop/motu-17-a-beautiful-mystery"');
    expect(html).toContain('$5,000');
    expect(html).not.toContain('motu-178');
    expect(html).toContain('Price on request');
    expect(html).toContain('https://www.justinaversano.com/available-artwork');
    expect(html).toContain('application/ld+json');
    expect(html).toContain('ETH at the US dollar price on the invoice date');
  });
  it('opens with the artist and the six projects, and puts Collect after them', async () => {
    const html = renderHome(await load(), 'https://agents.justinaversano.com');
    const at = (t) => html.indexOf(t);
    expect(at('the love and loss we carry')).toBeGreaterThan(0);
    const titles = ['Twin Flames', 'Smoke and Mirrors', 'Atlas', 'Every Day is a Gift', 'Cognition', 'Moments of the Unknown'].map((t) => at('<h2 class="pt">' + t));
    for (const i of titles) expect(i).toBeGreaterThan(at('the love and loss we carry'));
    expect([...titles].sort((a, b) => a - b)).toEqual(titles);
    expect(at('id="collect"')).toBeGreaterThan(titles[5]);
    expect(at('id="connect"')).toBeGreaterThan(at('id="collect"'));
  });
  it('shows each project with its image, years, mediums, words and page', async () => {
    const html = renderHome(await load(), 'https://agents.justinaversano.com');
    expect(html).toContain('href="https://www.justinaversano.com/cognition"');
    expect(html).toContain('2014–2015');
    expect(html).toContain('I made Cognition in the year after my mother passed.');
    expect(html).toContain('Super 8 film');
    expect((html.match(/<img /g) || []).length).toBeGreaterThanOrEqual(6);
    expect(html).toContain('alt="');
    expect(html).toContain('4 works available');
  });
  it('has the camera cursor and respects reduced motion', async () => {
    const html = renderHome(await load(), 'https://agents.justinaversano.com');
    expect(html).toMatch(/cursor:url\("data:image\/svg\+xml/);
    expect(html).toContain('prefers-reduced-motion');
  });
  it('describes the projects as series and each work as part of one', async () => {
    const html = renderHome(await load(), 'https://agents.justinaversano.com');
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const graph = ld['@graph'];
    expect(graph.filter((n) => n['@type'] === 'CreativeWorkSeries')).toHaveLength(6);
    const person = graph.find((n) => n['@type'] === 'Person');
    expect(person.sameAs).toContain('https://x.com/justinaversano');
    const list = graph.find((n) => n['@type'] === 'ItemList');
    const motu = list.itemListElement.find((e) => (e.item.identifier || e.item.sku) === 'MOTU-17').item;
    expect(motu['@type']).toBe('VisualArtwork');
    expect(motu.isPartOf['@id']).toContain('#moments-of-the-unknown');
    expect(motu.offers.price).toBe(5000);
  });
  it('escapes HTML in titles', () => {
    const html = renderHome([{ sku: 'X', kind: 'book', title: '<script>x</script>', priceUsd: 1, available: true, priceOnRequest: false, url: 'https://x', image: null }], 'https://a');
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('&lt;script&gt;');
  });
  it('llms.txt names the endpoints', () => {
    const t = renderLlms('https://agents.justinaversano.com');
    expect(t.startsWith('# ')).toBe(true);
    expect(t).toContain('https://agents.justinaversano.com/mcp');
    expect(t).toContain('https://www.justinaversano.com/llms');
    expect(t).toContain('https://agents.justinaversano.com/api/projects');
    expect(t).toContain('[Cognition](https://www.justinaversano.com/cognition)');
    expect(t).toContain('list_projects');
  });
  it('home falls back gracefully when the store is down', async () => {
    const res = await homeHandler(new Request('https://agents.example/'), { getWorks: async () => { throw new Error('x'); } });
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('The live list is unavailable right now');
  });
});

describe('career facts', () => {
  it('shows the confirmed career on the page, in structured data and in llms.txt', async () => {
    const { renderHome, renderLlms } = await import('../src/page.js');
    const html = renderHome([], 'https://agents.justinaversano.com');
    expect(html).toContain('<section class="career" id="career">');
    expect(html).toContain('Glitch Gallery, Marfa, Texas');
    expect(html.indexOf('id="career"')).toBeLessThan(html.indexOf('id="collect"'));
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const person = ld['@graph'].find((n) => n['@type'] === 'Person');
    expect(person.birthDate).toBe('1992-09-23');
    expect(ld['@graph'].filter((n) => n['@type'] === 'ExhibitionEvent')).toHaveLength(9);
    expect(ld['@graph'].find((n) => n.name === 'Fondazione Aversano').founder['@id']).toBe(person['@id']);
    const txt = renderLlms('https://agents.justinaversano.com');
    expect(txt).toContain('## Career');
    expect(txt).toContain('Brooklyn Lightroom, owner, 2014 to 2020');
  });
});
