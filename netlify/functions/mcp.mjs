import { getWorks } from '../../src/store.js';
import { handleRpc } from '../../src/mcp.js';

const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*' };

const preflight = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, authorization, mcp-protocol-version, mcp-session-id',
  'access-control-max-age': '86400',
};

export async function mcpHandler(req, deps = { getWorks }) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: preflight });
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Use POST with JSON-RPC (MCP Streamable HTTP).' }), { status: 405, headers: { ...headers, allow: 'POST' } });
  }
  let body;
  try { body = await req.json(); } catch {
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }), { status: 400, headers });
  }
  const batch = Array.isArray(body);
  const replies = (await Promise.all((batch ? body : [body]).map((m) => handleRpc(m, deps)))).filter(Boolean);
  if (!replies.length) return new Response(null, { status: 202, headers });
  return new Response(JSON.stringify(batch ? replies : replies[0]), { status: 200, headers });
}
export default (req) => mcpHandler(req);
export const config = { path: '/mcp' };
