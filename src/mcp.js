import { filterWorks } from '../netlify/functions/catalog.mjs';
import { ARTIST, PROJECTS, CAREER, findProject, projectSummary, projectDetail } from './projects.js';

export const SUPPORTED_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
export const SERVER_INFO = { name: 'justin-aversano-agent-desk', title: 'Justin Aversano — Agent Desk', version: '1.0.0' };

export const HOW_TO_BUY = [
  'Everything for sale is listed at https://www.justinaversano.com/available-artwork.',
  'Pay by card, PayPal or Venmo at checkout on that page, or in ETH at the US dollar price on the invoice date. Larger works and the Present film can also be bought by invoice: justin@justinaversano.com.',
  'Paintings ship insured within the US for $250 each, within 10 business days. The book ships by USPS, free when it comes with a painting. The tarot set, the installations and international orders ship by crate or freight, quoted after purchase.',
  "Each painting's NFT is sent to the buyer's wallet after delivery. The artist keeps reproduction rights. All sales are final; damage must be reported within 3 days of delivery.",
  'A person may buy through an AI agent acting for them. The buyer named at checkout is the customer.',
].join('\n\n');

const KINDS = ['painting', 'film', 'set', 'book'];
const SLUGS = PROJECTS.map((p) => p.slug);
export const TOOLS = [
  {
    name: 'list_projects',
    title: 'List the projects',
    description: "Who Justin Aversano is, in his words, and his six year-long projects: years, mediums, what each is about, its themes (for example grief, identity, tarot, artificial intelligence, birthdays, humanity), its page, and how many works from it are for sale.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_project',
    title: 'Get one project',
    description: "One project in full: Justin Aversano's own statement about it, its years, mediums, themes, image and page, and the works from it that are for sale.",
    inputSchema: { type: 'object', properties: { slug: { type: 'string', enum: SLUGS } }, required: ['slug'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'list_works',
    title: 'List available works',
    description: "List Justin Aversano's works for sale: Moments of the Unknown paintings, films, the tarot scroll set and books, with price in US dollars, availability, image and page link.",
    inputSchema: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: KINDS, description: 'Only this kind of work.' },
        project: { type: 'string', enum: SLUGS, description: 'Only works from this project.' },
        max_price_usd: { type: 'number', description: 'Only works priced at or below this amount.' },
        available_only: { type: 'boolean', default: true, description: 'Hide sold works (default true).' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_work',
    title: 'Get one work',
    description: 'Full details of one work by its SKU (for example MOTU-17), including medium, size, description and, for paintings, its Ethereum NFT contract and token ID.',
    inputSchema: { type: 'object', properties: { sku: { type: 'string' } }, required: ['sku'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'how_to_buy',
    title: 'How to buy',
    description: 'Payment methods, shipping, NFT transfer and sale terms.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

const summary = (w) => ({ sku: w.sku, kind: w.kind, project: w.project, title: w.title, priceUsd: w.priceUsd, priceOnRequest: w.priceOnRequest, available: w.available, editionsLeft: w.editionsLeft, url: w.url, image: w.image });
const text = (obj) => ({ content: [{ type: 'text', text: typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2) }] });
const toolError = (msg) => ({ content: [{ type: 'text', text: msg }], isError: true });
const ok = (id, result) => ({ jsonrpc: '2.0', id, result });
const fail = (id, code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });

async function callTool(name, args, { getWorks }) {
  if (name === 'how_to_buy') return text(HOW_TO_BUY);
  if (name === 'list_projects' || name === 'get_project') {
    let works = [];
    let down = false;
    try { works = await getWorks(); } catch { down = true; }
    const extra = down ? { storeUnavailable: true } : {};
    if (name === 'list_projects') return text({ artist: ARTIST, career: CAREER, projects: PROJECTS.map((p) => projectSummary(p, works)), ...extra });
    const p = findProject(args.slug);
    return p ? text({ ...projectDetail(p, works, summary), ...extra }) : toolError('not_found: no project ' + args.slug + '. Projects: ' + SLUGS.join(', '));
  }
  let works;
  try { works = await getWorks(); } catch { return toolError('store_unavailable: the store could not be reached. Try again shortly.'); }
  if (name === 'list_works') {
    const list = filterWorks(works, {
      kind: KINDS.includes(args.kind) ? args.kind : null,
      project: SLUGS.includes(args.project) ? args.project : null,
      maxPrice: typeof args.max_price_usd === 'number' ? args.max_price_usd : null,
      available: args.available_only === false ? null : true,
    });
    return text({ count: list.length, works: list.map(summary) });
  }
  const sku = String(args.sku || '').toLowerCase();
  const work = works.find((w) => w.sku.toLowerCase() === sku);
  return work ? text(work) : toolError('not_found: no work with SKU ' + args.sku);
}

export async function handleRpc(msg, deps) {
  if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return fail(msg && msg.id, -32600, 'Invalid Request');
  const isNotification = !('id' in msg);
  if (isNotification) return null;
  const { id, method, params = {} } = msg;
  switch (method) {
    case 'initialize': {
      const asked = params.protocolVersion;
      return ok(id, {
        protocolVersion: SUPPORTED_VERSIONS.includes(asked) ? asked : SUPPORTED_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: ARTIST.statement + ' Start with list_projects and get_project to learn the work and the ideas behind it, in his own words; use list_works and get_work for what is for sale, and how_to_buy for the terms. Read-only: purchases happen at https://www.justinaversano.com/available-artwork.',
      });
    }
    case 'ping':
      return ok(id, {});
    case 'tools/list':
      return ok(id, { tools: TOOLS });
    case 'tools/call': {
      if (!TOOLS.some((t) => t.name === params.name)) return fail(id, -32602, 'Unknown tool: ' + params.name);
      return ok(id, await callTool(params.name, params.arguments || {}, deps));
    }
    default:
      return fail(id, -32601, 'Method not found: ' + method);
  }
}
