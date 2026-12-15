import { describe, it, expect } from 'vitest';
import { ARTIST, PROJECTS, projectOf, projectSummary } from '../src/projects.js';
import { toWorks, SITE } from '../src/works.js';
import { fetchStore } from '../src/store.js';
import { projectsHandler } from '../netlify/functions/projects.mjs';
import { catalogHandler } from '../netlify/functions/catalog.mjs';
import { stubFetch } from './helpers.js';

const load = async () => toWorks(await fetchStore({ fetchImpl: stubFetch() }));
const get = (path, deps = { getWorks: load }) => projectsHandler(new Request('https://agents.example' + path), deps);

describe('projects', () => {
  it('has the six projects in the order of the homepage grid', () => {
    expect(PROJECTS.map((p) => p.slug)).toEqual([
      'twin-flames', 'smoke-and-mirrors', 'atlas', 'every-day-is-a-gift', 'cognition', 'moments-of-the-unknown',
    ]);
  });
  it('gives every project dates, mediums, his words, themes, an image and its page', () => {
    for (const p of PROJECTS) {
      expect(p.start < p.end).toBe(true);
      expect(p.years).toMatch(/^\d{4}–\d{4}$/);
      expect(p.mediums.length).toBeGreaterThan(0);
      expect(p.statement.length).toBeGreaterThan(0);
      for (const s of p.statement) expect(s.length).toBeGreaterThan(40);
      expect(p.summary.length).toBeGreaterThan(40);
      expect(p.themes.length).toBeGreaterThan(1);
      expect(p.image).toMatch(/^https:\/\/images\.squarespace-cdn\.com\//);
      expect(p.url.startsWith(SITE + '/')).toBe(true);
    }
  });
  it('lets an assistant find the project about grief', () => {
    const grief = PROJECTS.filter((p) => p.themes.includes('grief'));
    expect(grief.map((p) => p.slug)).toEqual(['cognition']);
    expect(grief[0].statement.join(' ')).toContain('my mother passed');
  });
  it('describes the artist in his own words', () => {
    expect(ARTIST.statement).toContain('the love and loss we carry');
    expect(ARTIST.sameAs).toContain('https://www.linkedin.com/in/justinaversano');
  });
  it('links each work to its project', async () => {
    const works = await load();
    const by = Object.fromEntries(works.map((w) => [w.sku, w.project]));
    expect(by['MOTU-17']).toBe('moments-of-the-unknown');
    expect(by.PRESENT).toBe('moments-of-the-unknown');
    expect(by.SQ6446457).toBe('moments-of-the-unknown');
    expect(by.SQ6051242).toBe('smoke-and-mirrors');
    expect(by.SQ3151278).toBe('twin-flames');
    expect(projectOf('nope')).toBeNull();
  });
  it('summarises a project with what is available from it', async () => {
    const s = projectSummary(PROJECTS.find((p) => p.slug === 'smoke-and-mirrors'), await load());
    expect(s.availableWorks).toBe(1);
    expect(s.fromUsd).toBe(100);
    expect(s.statement).toBeUndefined();
  });
});

describe('projects API', () => {
  it('lists the projects with the artist', async () => {
    const res = await get('/api/projects');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.artist.name).toBe('Justin Aversano');
    expect(body.projects).toHaveLength(6);
    expect(body.projects.find((p) => p.slug === 'moments-of-the-unknown').availableWorks).toBe(4);
  });
  it('returns one project with its statement and available works', async () => {
    const body = await (await get('/api/projects/smoke-and-mirrors')).json();
    expect(body.title).toBe('Smoke and Mirrors');
    expect(body.statement[0]).toContain('my portrait of the tarot');
    expect(body.works.map((w) => w.sku)).toEqual(['SQ6051242']);
  });
  it('404s an unknown project', async () => {
    expect((await get('/api/projects/nope')).status).toBe(404);
  });
  it('still serves the projects when the store is down', async () => {
    const res = await get('/api/projects/cognition', { getWorks: async () => { throw new Error('x'); } });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.works).toEqual([]);
    expect(body.storeUnavailable).toBe(true);
  });
  it('the catalog filters by project', async () => {
    const res = await catalogHandler(new Request('https://agents.example/api/works?project=smoke-and-mirrors&available=true'), { getWorks: load });
    expect((await res.json()).works.map((w) => w.sku)).toEqual(['SQ6051242']);
  });
});
