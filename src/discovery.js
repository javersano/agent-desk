// Plain-text and machine-readable views of the desk, so assistants and agents can read Justin's
// work without parsing HTML: the full text (llms-full.txt and index.md), one markdown file per
// project, and the discovery documents (MCP server card, API catalog, OpenAPI, security.txt).
// Everything here states facts; nothing addresses the reader as an AI.
import { ARTIST, PROJECTS, projectSummary } from './projects.js';
import { SITE, PAINTING_MEDIUM, PAINTING_SIZE, INQUIRY_EMAIL } from './works.js';
import { HOW_TO_BUY, SERVER_INFO, SUPPORTED_VERSIONS, TOOLS } from './mcp.js';
import { careerText } from './page.js';

export const ORIGIN = 'https://agents.justinaversano.com';
export const SECURITY_EXPIRES = '2027-12-14T00:00:00.000Z';

const usd = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
const price = (w) => (w.priceOnRequest ? 'price on request' : usd(w.priceUsd) + (w.editionsLeft > 1 ? ' each, ' + w.editionsLeft + ' editions left' : w.editionsLeft === 1 ? ', 1 edition left' : ''));
const forSaleLine = (s) => (s.availableWorks ? s.availableWorks + (s.availableWorks === 1 ? ' work' : ' works') + ' available' + (s.fromUsd != null ? ', from ' + usd(s.fromUsd) : '') : 'No works from this project are for sale right now');

export const tokenEstimate = (text) => Math.ceil(text.length / 4);

function projectSection(p, works, origin, level = '###') {
  const s = projectSummary(p, works);
  return [
    level + ' ' + p.title + ' (' + p.years + ')', '',
    p.summary, '',
    '- Mediums: ' + p.mediums.join(', '),
    '- Themes: ' + p.themes.join(', '),
    '- Page: ' + p.url,
    '- Image: ' + p.image,
    '- For sale: ' + forSaleLine(s),
    '- As JSON: ' + origin + '/api/projects/' + p.slug,
    '', 'In his words:', '',
    ...p.statement.flatMap((t) => ['> ' + t, '>']).slice(0, -1),
  ].join('\n');
}

function worksSection(works, storeDown) {
  if (storeDown) return '## Available works\n\nThe live list is unavailable right now. Everything for sale is at ' + SITE + '/available-artwork.';
  const live = works.filter((w) => w.available);
  const major = live.filter((w) => w.kind !== 'painting');
  const paintings = live.filter((w) => w.kind === 'painting');
  return [
    '## Available works', '',
    live.length + ' works are available now. Each has its own page where it can be bought.', '',
    '### Films, scrolls and books', '',
    ...major.map((w) => '- [' + w.title + '](' + w.url + '): ' + price(w) + (w.medium ? '. ' + w.medium : '') + '.'),
    '', '### Moments of the Unknown paintings, ' + paintings.length + ' available', '',
    PAINTING_MEDIUM + '. ' + PAINTING_SIZE + '. Each painting is unique and comes with its NFT on Ethereum; the token ID is the painting number.', '',
    ...paintings.map((w) => '- [' + w.title.replace(/^Moments of the Unknown /, '') + '](' + w.url + '): ' + price(w)),
  ].join('\n');
}

function endpoints(origin) {
  return [
    '## Machine-readable addresses', '',
    '- MCP server (Streamable HTTP, read-only): ' + origin + '/mcp. Tools: ' + TOOLS.map((t) => t.name).join(', ') + '.',
    '- MCP server card: ' + origin + '/.well-known/mcp/server-card.json',
    '- Projects as JSON: ' + origin + '/api/projects',
    '- Catalog as JSON: ' + origin + '/api/works',
    '- Product feed (OpenAI format): ' + origin + '/feed.jsonl',
    '- OpenAPI description: ' + origin + '/openapi.json',
    '- API catalog (RFC 9727): ' + origin + '/.well-known/api-catalog',
    '- Short summary: ' + origin + '/llms.txt',
    '- This full text: ' + origin + '/llms-full.txt, also at ' + origin + '/index.md',
    '- One project as markdown: ' + origin + '/projects/{slug}.md, slugs ' + PROJECTS.map((p) => p.slug).join(', '),
    '- Where people buy: ' + SITE + '/available-artwork',
  ].join('\n');
}

// The whole desk as markdown: the artist, all six projects in his words, career, what is for sale,
// how to buy and the machine-readable addresses.
export function renderFull(origin, works = [], { storeDown = false } = {}) {
  return [
    '# Justin Aversano', '',
    '> ' + ARTIST.statement, '',
    ARTIST.voice, '',
    ...ARTIST.credits.map((c) => '- ' + c),
    '- Based in ' + ARTIST.city + '. Contact: ' + ARTIST.email,
    '- Elsewhere: ' + ARTIST.sameAs.join(', '),
    '', '## Projects', '',
    PROJECTS.map((p) => projectSection(p, works, origin)).join('\n\n'),
    '', careerText(), '',
    worksSection(works, storeDown), '',
    '## How to buy', '', HOW_TO_BUY, '',
    endpoints(origin), '',
  ].join('\n');
}

export function renderProjectMarkdown(p, works, origin) {
  const live = works.filter((w) => w.project === p.slug && w.available);
  return [
    projectSection(p, works, origin, '#').replace(/^# (.*)$/m, '# $1, by Justin Aversano'),
    '', '## Works for sale from ' + p.title, '',
    ...(live.length ? live.map((w) => '- [' + w.title + '](' + w.url + '): ' + price(w)) : ['None right now. Everything for sale is at ' + SITE + '/available-artwork.']),
    '', 'About the artist: ' + origin + '/index.md', '',
  ].join('\n');
}

export function serverCard(origin = ORIGIN) {
  return {
    version: '1.0',
    protocolVersion: SUPPORTED_VERSIONS[0],
    serverInfo: SERVER_INFO,
    description: 'Read-only MCP server for the work of the artist Justin Aversano: his six projects in his own words, his career, the works available from his studio and how to buy them.',
    documentationUrl: origin + '/',
    transport: { type: 'streamable-http', endpoint: origin + '/mcp' },
    authentication: { required: false },
    capabilities: { tools: { listChanged: false } },
    tools: TOOLS,
  };
}

export function apiCatalog(origin = ORIGIN) {
  const doc = [{ href: origin + '/', type: 'text/html' }, { href: origin + '/llms-full.txt', type: 'text/plain' }];
  const oas = [{ href: origin + '/openapi.json', type: 'application/vnd.oai.openapi+json;version=3.1' }];
  return {
    linkset: [
      { anchor: origin + '/api/projects', 'service-desc': oas, 'service-doc': doc },
      { anchor: origin + '/api/works', 'service-desc': oas, 'service-doc': doc },
      { anchor: origin + '/feed.jsonl', 'service-doc': doc },
      { anchor: origin + '/mcp', 'service-desc': [{ href: origin + '/.well-known/mcp/server-card.json', type: 'application/json' }], 'service-doc': doc },
    ],
  };
}

export function openApi(origin = ORIGIN) {
  const ref = (n) => ({ $ref: '#/components/schemas/' + n });
  const jsonOf = (schema, description) => ({ description, content: { 'application/json': { schema } } });
  const notFound = jsonOf(ref('Error'), 'Not found');
  const down = jsonOf(ref('Error'), 'The store could not be reached');
  const slugs = PROJECTS.map((p) => p.slug);
  return {
    openapi: '3.1.0',
    info: {
      title: 'Justin Aversano — Agent Desk',
      version: SERVER_INFO.version,
      description: 'Read-only JSON about the artist Justin Aversano: his projects in his own words and the works available from his studio. Purchases happen at ' + SITE + '/available-artwork.',
      contact: { name: ARTIST.name, email: INQUIRY_EMAIL, url: SITE },
    },
    servers: [{ url: origin }],
    paths: {
      '/api/projects': { get: { operationId: 'listProjects', summary: 'The artist, his career and his six projects', responses: { 200: jsonOf({ type: 'object', properties: { artist: { type: 'object' }, career: { type: 'object' }, projects: { type: 'array', items: ref('Project') } } }, 'The artist and his projects') } } },
      '/api/projects/{slug}': { get: { operationId: 'getProject', summary: 'One project in full, with his statement and the works from it that are for sale', parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string', enum: slugs } }], responses: { 200: jsonOf(ref('Project'), 'One project'), 404: notFound } } },
      '/api/works': { get: { operationId: 'listWorks', summary: 'Every work, each naming its project', parameters: [
        { name: 'project', in: 'query', schema: { type: 'string', enum: slugs } },
        { name: 'kind', in: 'query', schema: { type: 'string', enum: ['painting', 'film', 'set', 'book'] } },
        { name: 'maxPrice', in: 'query', description: 'US dollars', schema: { type: 'number' } },
        { name: 'available', in: 'query', schema: { type: 'boolean' } },
      ], responses: { 200: jsonOf({ type: 'object', properties: { updated: { type: 'string', format: 'date-time' }, count: { type: 'integer' }, works: { type: 'array', items: ref('Work') } } }, 'Works'), 503: down } } },
      '/api/works/{sku}': { get: { operationId: 'getWork', summary: 'One work by SKU, for example MOTU-17', parameters: [{ name: 'sku', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: jsonOf(ref('Work'), 'One work'), 404: notFound, 503: down } } },
      '/feed.jsonl': { get: { operationId: 'productFeed', summary: 'Product feed in OpenAI format, one JSON object per line', responses: { 200: { description: 'Feed', content: { 'application/jsonl': { schema: { type: 'string' } } } }, 503: down } } },
    },
    components: {
      schemas: {
        Error: { type: 'object', properties: { error: { type: 'string' }, message: { type: 'string' } } },
        Project: { type: 'object', properties: {
          slug: { type: 'string' }, title: { type: 'string' }, years: { type: 'string' }, start: { type: 'string' }, end: { type: 'string' },
          mediums: { type: 'array', items: { type: 'string' } }, themes: { type: 'array', items: { type: 'string' } },
          summary: { type: 'string' }, statement: { type: 'array', items: { type: 'string' }, description: 'His own words' },
          url: { type: 'string', format: 'uri' }, image: { type: 'string', format: 'uri' },
          availableWorks: { type: 'integer' }, fromUsd: { type: ['number', 'null'] }, works: { type: 'array', items: ref('Work') },
        } },
        Work: { type: 'object', properties: {
          sku: { type: 'string' }, kind: { type: 'string', enum: ['painting', 'film', 'set', 'book'] }, project: { type: ['string', 'null'] },
          title: { type: 'string' }, priceUsd: { type: ['number', 'null'] }, priceOnRequest: { type: 'boolean' }, available: { type: 'boolean' },
          editionsLeft: { type: ['integer', 'null'] }, url: { type: 'string', format: 'uri' }, image: { type: ['string', 'null'] },
          description: { type: 'string' }, medium: { type: ['string', 'null'] }, size: { type: ['string', 'null'] },
          nft: { type: ['object', 'null'], properties: { chain: { type: 'string' }, contract: { type: 'string' }, tokenId: { type: 'integer' } } },
          buy: { type: 'string' },
        } },
      },
    },
  };
}

export function securityTxt(origin = ORIGIN) {
  return [
    'Contact: mailto:' + INQUIRY_EMAIL,
    'Expires: ' + SECURITY_EXPIRES,
    'Preferred-Languages: en',
    'Canonical: ' + origin + '/.well-known/security.txt',
    '',
  ].join('\n');
}

// Public half of the key that proves to the official MCP registry that this domain publishes
// com.justinaversano.agents/* (the private half never leaves the publisher's machine).
export const REGISTRY_AUTH = 'v=MCPv1; k=ed25519; p=AeQsh28LV08OiJMXq1XOuj1dQV0yOVKRKmVBIoc1vUU=';

// Every discovery document by path, with its content type.
export function discoveryDocs(origin = ORIGIN) {
  const pretty = (o) => JSON.stringify(o, null, 2) + '\n';
  return {
    '/.well-known/mcp/server-card.json': ['application/json', pretty(serverCard(origin))],
    '/.well-known/api-catalog': ['application/linkset+json', pretty(apiCatalog(origin))],
    '/openapi.json': ['application/vnd.oai.openapi+json', pretty(openApi(origin))],
    '/.well-known/security.txt': ['text/plain', securityTxt(origin)],
    '/.well-known/mcp-registry-auth': ['text/plain', REGISTRY_AUTH + '\n'],
  };
}

