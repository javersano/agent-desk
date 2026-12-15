# Agent Desk Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A small Netlify site that reads Justin Aversano's Squarespace store live and serves it to AI agents as a catalog API, a ChatGPT product feed, a read-only MCP server, an llms.txt and a landing page.

**Architecture:** One pure module turns Squarespace's collection JSON into `Work` objects; three Netlify Functions (catalog, feed, mcp) call it through a cached `getWorks()`; static `public/` holds the landing page and llms.txt. No money moves in phase 1.

**Tech Stack:** Node 22 ESM, Netlify Functions v2 (Web `Request`/`Response`), Vitest. No MCP SDK: the MCP endpoint is a small stateless JSON-RPC handler (Streamable HTTP, JSON responses).

**Spec:** `claude/agent-desk-design.md` (project doc; copy in `docs/superpowers/specs/agent-desk-design.md`)

## Global Constraints

- Store source: `https://www.justinaversano.com/shop?format=json` and `https://www.justinaversano.com/imported-products?format=json`, following `pagination.nextPageUrl` until absent.
- Cache: in-memory 300 s per function instance; responses send `Cache-Control: public, max-age=300`.
- Painting NFT: Ethereum contract `0x0889fc20a728131f0d89b6a140e32229ecaf239b`, token ID = painting number (SKU `MOTU-<n>`).
- Painting medium: `Super 8 film, photography, artificial intelligence, acrylic and silkscreen on canvas, augmented reality, NFT`; size: `30 × 40 in (76.2 × 101.6 cm)`.
- Present (not a store product): title `Present, Moments of the Unknown`, one-hour film with its LED wall, price on request, inquiry `justin@justinaversano.com`.
- Feed brand and seller_name: `Justin Aversano`; seller_url `https://www.justinaversano.com`; store_country `US`; target_countries `["US"]`; paintings shipping_price `250.00 USD`; accepts_returns `false`.
- No instructions addressed to AI systems anywhere in served content; facts only.
- No wallet keys, no payment code in phase 1.

## Review Focus

1. Squarespace is down or slow (timeout 8 s): every endpoint answers 503 JSON `{"error":"store_unavailable"}`; MCP returns a JSON-RPC error, never a crash. → Task 1 test `fetchStore rejects on timeout`, Task 3 test `catalog returns 503 when store fails`.
2. A collection has more than one page: all pages are read. → Task 1 test `follows pagination`.
3. Unknown or lowercase SKU on `/api/works/{sku}`: lookup is case-insensitive; unknown → 404 JSON. → Task 3 tests.
4. Future with one of two editions sold: `editionsLeft: 1`, still available. → Task 1 test `counts editions left`.
5. Variant price given as `priceMoney.value` string or legacy `price` in cents: both give the same `priceUsd`. → Task 1 test `reads legacy cents price`.

---

### Task 1: Store reader and Work model

**Files:**
- Create: `package.json`, `src/store.js`, `src/works.js`
- Test: `tests/works.test.js`, `tests/fixtures/shop-page1.json`, `tests/fixtures/shop-page2.json`, `tests/fixtures/imported.json`

**Interfaces:**
- Produces:
  - `fetchStore({ fetchImpl = fetch, base = 'https://www.justinaversano.com', timeoutMs = 8000 } = {}) => Promise<Array<{ item: object, collection: '/shop' | '/imported-products' }>>`
  - `toWorks(entries) => Work[]` (sorted: non-paintings first in fixed order past, future, set, book, then paintings by number; includes the static Present work first)
  - `getWorks({ fetchImpl, now = Date.now } = {}) => Promise<Work[]>` (300 s in-memory cache)
  - `Work = { sku, kind: 'painting'|'film'|'set'|'book', title, priceUsd: number|null, priceOnRequest: boolean, available: boolean, editionsLeft: number|null, url: string|null, image: string|null, description: string, medium: string|null, size: string|null, nft: { chain: 'ethereum', contract: string, tokenId: number } | null, buy: 'checkout'|'inquiry' }`

- [ ] **Step 1: Write fixtures and failing tests.** Fixtures copy the real field names: `items[].title, urlId, body (HTML), assetUrl, items[].assetUrl, variants[].sku, variants[].qtyInStock, variants[].unlimited, variants[].priceMoney.value` (string, e.g. `"3500.00"`). Page 1 has `pagination: { nextPage: true, nextPageUrl: '/shop?offset=2' }`. Tests:
  - `follows pagination`: stub fetch serving page1 → page2 → imported; `fetchStore` returns all items with their collection.
  - `fetchStore rejects on timeout`: stub that never resolves, `timeoutMs: 10` → rejects with `store_unavailable`.
  - `maps a painting`: `MOTU-17` → `kind 'painting'`, `priceUsd 5000`, `nft.tokenId 17`, `url 'https://www.justinaversano.com/shop/motu-17-a-beautiful-mystery'`, `image` ends with `.jpg?format=1500w`, `description` has no HTML tags.
  - `counts editions left`: Future with variants `[qty 0, qty 1]` → `available true, editionsLeft 1`.
  - `reads legacy cents price`: variant `{ price: 350000 }` with no priceMoney → `priceUsd 3500`.
  - `sold work is unavailable`: all variants qty 0 → `available false`.
  - `includes Present`: first work has `priceOnRequest true, buy 'inquiry', priceUsd null`.
- [ ] **Step 2: Run** `npx vitest run tests/works.test.js` → FAIL (modules missing).
- [ ] **Step 3: Implement** `src/store.js` (`fetchStore`, `getWorks`) and `src/works.js` (`toWorks`). Kind by SKU: `MOTU-*` painting; SQ6303219 and SQ6446457 film; SQ5332183 set; SQ6051242 and SQ3151278 book. Image: first `items[0].assetUrl` else `assetUrl`, plus `?format=1500w`; null if neither. Description: strip tags, collapse whitespace.
- [ ] **Step 4: Run** `npx vitest run` → PASS.
- [ ] **Step 5: Commit** `git commit -am "store reader and Work model"`

### Task 2: ChatGPT product feed

**Files:**
- Create: `src/feed.js`, `netlify/functions/feed.mjs`
- Test: `tests/feed.test.js`

**Interfaces:**
- Consumes: `Work`, `getWorks`
- Produces: `toFeedRecord(work) => object | null` (null for unavailable or price-on-request works); `toJsonl(works) => string`

- [ ] **Step 1: Failing tests:** painting record has `item_id 'MOTU-17'`, `price '5000.00 USD'`, `availability 'in_stock'`, `shipping_price '250.00 USD'`, `brand 'Justin Aversano'`, `target_countries ['US']`, `store_country 'US'`, `condition 'new'`, `accepts_returns false`, `image_url` absolute https; Present → null; sold → null; book has no `shipping_price`; `toJsonl` gives one JSON object per line, trailing newline; `description` ≤ 5000 chars; `title` ≤ 150 chars.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** `product_category`: paintings and films and set `Home & Garden > Decor > Artwork`, books `Media > Books`. Function at path `/feed.jsonl` returns `content-type: application/jsonl; charset=utf-8`; on store failure 503.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit.**

### Task 3: Catalog API

**Files:**
- Create: `netlify/functions/catalog.mjs`, `src/http.js`
- Test: `tests/catalog.test.js`

**Interfaces:**
- Consumes: `getWorks`
- Produces: `catalogHandler(request, { getWorks }) => Promise<Response>`; `json(body, status=200) => Response` with CORS `*` and cache header.

- [ ] **Step 1: Failing tests:** `GET /api/works` → 200, `{ updated, count, works }` with `count === works.length`; `?kind=painting&maxPrice=3500&available=true` filters; `GET /api/works/motu-17` → that work (case-insensitive); unknown SKU → 404 `{"error":"not_found"}`; `catalog returns 503 when store fails`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement**; function config `path: ['/api/works', '/api/works/*']`.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit.**

### Task 4: MCP endpoint (read-only)

**Files:**
- Create: `src/mcp.js`, `netlify/functions/mcp.mjs`
- Test: `tests/mcp.test.js`

**Interfaces:**
- Consumes: `getWorks`, `Work`
- Produces: `handleRpc(message, { getWorks }) => Promise<object|null>` (null for notifications); tools `list_works({ kind?, max_price_usd?, available_only = true })`, `get_work({ sku })`, `how_to_buy()`.

- [ ] **Step 1: Failing tests:** `initialize` → result with `protocolVersion` equal to the client's if it is one of `['2025-11-25','2025-06-18','2025-03-26']`, else `'2025-11-25'`; `capabilities.tools` present; `serverInfo.name 'justin-aversano-agent-desk'`. `tools/list` → 3 tools with JSON-schema `inputSchema`. `tools/call list_works {kind:'painting', max_price_usd:2500}` → `content[0].type 'text'`, parsed JSON lists only paintings ≤ 2500. `get_work` unknown → `isError true`. `notifications/initialized` → null. Unknown method → error code `-32601`. Store failure → tool result `isError true` with text `store_unavailable`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** HTTP: POST `/mcp` accepts a JSON-RPC object or array, replies `application/json` (202 empty for notification-only); GET `/mcp` → 405. `how_to_buy` text matches the /llms page "How to buy" section verbatim (card, PayPal or Venmo at checkout; ETH at the US dollar price on the invoice date; shipping terms; NFT sent after delivery; all sales final).
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit.**

### Task 5: Landing page, llms.txt, config, deploy

**Files:**
- Create: `public/index.html`, `public/llms.txt`, `netlify.toml`, `README.md`

- [ ] **Step 1:** `netlify.toml` with `publish = "public"`, `functions = "netlify/functions"`, node 22. `llms.txt` lists the endpoints and links back to justinaversano.com/llms. Landing page: one plain page naming the endpoints, with a link to Available Artworks.
- [ ] **Step 2: Run** `npx vitest run` → all PASS.
- [ ] **Step 3: Deploy** to a new Netlify site (name `justin-aversano-agents`) after Justin's OK; verify live: `/api/works` count equals the store's painting count + other works, `/feed.jsonl` first line parses, MCP `tools/list` over HTTP returns 3 tools.
- [ ] **Step 4: Commit and hand Justin the one DNS record** for `agents.justinaversano.com` (CNAME to the Netlify site).
