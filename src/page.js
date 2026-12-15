import { SITE, PAINTING_MEDIUM } from './works.js';
import { HOW_TO_BUY } from './mcp.js';
import { ARTIST, PROJECTS, CAREER, projectSummary } from './projects.js';

const FONT = 'https://static1.squarespace.com/static/528fb795e4b01418db7c772f/t/6b1e4127be12a16db08b871a/1797144871902/AversanoHand-Bold.woff2';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const usd = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
const linkify = (s) => esc(s).replace(/(https:\/\/[^\s<]+[^\s<.,;)])/g, '<a href="$1">$1</a>').replace(/([\w.]+@[\w.]+\.\w+)/g, '<a href="mailto:$1">$1</a>');

// His site's camera cursor: a small hand-drawn camera, hotspot at the lens.
const CAMERA = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="28" viewBox="0 0 34 28">' +
  '<path d="M3 8.5h6.2l2.4-4h10.8l2.4 4H31v16H3z" fill="#fff" stroke="#1f2a2b" stroke-width="2" stroke-linejoin="round"/>' +
  '<circle cx="17" cy="16" r="5.6" fill="#85ced1" stroke="#1f2a2b" stroke-width="2"/>' +
  '<circle cx="27" cy="11.5" r="1.3" fill="#1f2a2b"/></svg>');

function priceOf(w) {
  if (w.priceOnRequest) return 'Price on request';
  const each = w.editionsLeft && w.editionsLeft > 1 ? ' each, ' + w.editionsLeft + ' editions left' : w.editionsLeft === 1 ? ', 1 edition left' : '';
  return usd(w.priceUsd) + each;
}

const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

function projectBlock(p, works, i) {
  const s = projectSummary(p, works);
  const forSale = s.availableWorks
    ? '<a class="buy" href="#collect">' + esc(plural(s.availableWorks, 'work', 'works')) + ' available' + (s.fromUsd != null ? ', from ' + esc(usd(s.fromUsd)) : '') + '</a>'
    : '';
  return `
<article class="project${i % 2 ? ' flip' : ''}" id="${esc(p.slug)}">
  <a class="frame" href="${esc(p.url)}"><img src="${esc(p.image)}" alt="${esc(p.imageAlt)}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async"></a>
  <div class="words">
    <h2 class="pt">${esc(p.title)}</h2>
    <p class="when">${esc(p.years)}</p>
    <p class="how">${esc(p.mediums.join(', '))}</p>
    ${p.statement.map((t) => '<p class="voice">' + esc(t) + '</p>').join('\n    ')}
    <p class="go"><a href="${esc(p.url)}">See ${esc(p.title)}</a>${forSale ? '<br>' + forSale : ''}</p>
  </div>
</article>`;
}

const link = (text, url) => url ? '<a href="' + esc(url) + '">' + esc(text) + '</a>' : esc(text);

function careerHtml() {
  const show = (e) => '<li><span class="k">' + esc(e.when) + '</span> ' + link(e.title, e.url) + ', ' + esc(e.venue) + '. ' + esc(e.kind) + (e.note ? ', ' + esc(e.note) : '') + '.</li>';
  const org = (o) => '<li>' + link(o.name, o.url) + ' <span class="k">' + esc(o.role + ', ' + o.years) + '</span>. ' + esc(o.about) + '</li>';
  return '<h3>Exhibitions</h3><ul class="plain">' + CAREER.exhibitions.map(show).join('') + '</ul>' +
    '<h3>Organizations</h3><ul class="plain">' + CAREER.organizations.map(org).join('') + '</ul>' +
    '<h3>Programs</h3><p class="small">' + CAREER.programs.map(esc).join('; ') + '.</p>' +
    '<h3>How he works</h3><ul class="plain">' + CAREER.process.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
    '<h3>Press</h3><ul class="plain">' + CAREER.press.map((x) => '<li>' + link(x.outlet, x.url) + ', ' + esc(x.about) + '</li>').join('') + '</ul>';
}

export function careerText() {
  return [
    '## Career', '', 'Born ' + ARTIST.born + '.', '', '### Exhibitions', '',
    ...CAREER.exhibitions.map((e) => '- ' + e.when + ': ' + e.title + ', ' + e.venue + '. ' + e.kind + (e.note ? ', ' + e.note : '') + '.' + (e.url ? ' ' + e.url : '')),
    '', '### Organizations', '',
    ...CAREER.organizations.map((o) => '- ' + o.name + ', ' + o.role.toLowerCase() + ', ' + o.years + ': ' + o.about + (o.url ? ' ' + o.url : '')),
    '', '### Programs', '', ...CAREER.programs.map((x) => '- ' + x),
    '', '### How he works', '', ...CAREER.process.map((x) => '- ' + x),
    '', '### Press', '', ...CAREER.press.map((x) => '- ' + x.outlet + ', ' + x.about + ': ' + x.url),
  ].join('\n');
}

function structuredData(works, origin) {
  const person = { '@type': 'Person', '@id': SITE + '/#justin', name: ARTIST.name, url: SITE, jobTitle: 'Artist', description: ARTIST.statement, birthDate: ARTIST.born,
    homeLocation: { '@type': 'Place', name: ARTIST.city }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'School of Visual Arts' }, email: ARTIST.email, sameAs: ARTIST.sameAs };
  const orgs = CAREER.organizations.map((o) => ({ '@type': 'Organization', name: o.name, url: o.url, foundingDate: o.founded, description: o.about, founder: { '@id': person['@id'] } }));
  const shows = CAREER.exhibitions.map((e) => ({ '@type': 'ExhibitionEvent', name: e.title, startDate: e.start, endDate: e.end,
    location: { '@type': 'Place', name: e.venue }, description: [e.kind + ' exhibition', e.note].filter(Boolean).join(', '), url: e.url, performer: { '@id': person['@id'] } }));
  const seriesId = (slug) => origin + '/#' + slug;
  const series = PROJECTS.map((p) => ({
    '@type': 'CreativeWorkSeries', '@id': seriesId(p.slug), name: p.title, url: p.url, image: p.image,
    description: p.summary, abstract: p.statement.join(' '), startDate: p.start, endDate: p.end,
    keywords: [...p.themes, ...p.mediums].join(', '), creator: { '@id': person['@id'] },
  }));
  const offer = (w) => ({ '@type': 'Offer', price: w.priceUsd, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: w.url });
  const item = (w) => w.kind === 'painting'
    ? { '@type': 'VisualArtwork', name: w.title, identifier: w.sku, url: w.url, image: w.image || undefined, artform: 'Painting', artMedium: PAINTING_MEDIUM,
        width: { '@type': 'Distance', name: '30 in' }, height: { '@type': 'Distance', name: '40 in' },
        creator: { '@id': person['@id'] }, isPartOf: { '@id': seriesId(w.project) }, offers: offer(w) }
    : { '@type': 'Product', name: w.title, sku: w.sku, url: w.url, image: w.image || undefined, brand: { '@type': 'Brand', name: ARTIST.name },
        isRelatedTo: w.project ? { '@id': seriesId(w.project) } : undefined, offers: offer(w) };
  const live = works.filter((w) => w.available && !w.priceOnRequest);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      ...series,
      ...orgs,
      ...shows,
      { '@type': 'ItemList', name: 'Works available from the studio of ' + ARTIST.name, numberOfItems: live.length,
        itemListElement: live.map((w, i) => ({ '@type': 'ListItem', position: i + 1, item: item(w) })) },
    ],
  };
}

export function renderHome(works, origin, { storeDown = false } = {}) {
  const live = works.filter((w) => w.available);
  const major = live.filter((w) => w.kind !== 'painting');
  const paintings = live.filter((w) => w.kind === 'painting');
  const item = (w) => '<li><a href="' + esc(w.url) + '">' + esc(w.kind === 'painting' ? w.title.replace(/^Moments of the Unknown /, '') : w.title) + '</a> <span class="p">' + esc(priceOf(w)) + '</span></li>';
  const collect = storeDown
    ? '<p class="note">The live list is unavailable right now. Everything for sale is on <a href="' + SITE + '/available-artwork">Available Artworks</a>.</p>'
    : '<p class="lead">Original works from the projects above, each with its own page where it can be bought. ' + esc(plural(live.length, 'work is', 'works are')) + ' available now.</p>' +
      '<h3>Films, scrolls and books</h3><ul class="major">' + major.map(item).join('') + '</ul>' +
      '<h3>Moments of the Unknown paintings, ' + paintings.length + ' available</h3><p class="small">' + esc(PAINTING_MEDIUM) + '. 30 × 40 in. Each painting is unique and comes with its NFT on Ethereum; the token ID is the painting number.</p><ol class="cols">' + paintings.map(item).join('') + '</ol>';
  const ld = JSON.stringify(structuredData(works, origin)).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Justin Aversano — the work, the ideas, and what is available</title>
<meta name="description" content="${esc(ARTIST.statement)} Six projects in his own words, and the works available from the studio, for people and their AI assistants.">
<meta property="og:title" content="Justin Aversano"><meta property="og:description" content="${esc(ARTIST.statement)}"><meta property="og:image" content="${esc(PROJECTS[0].image)}">
<link rel="canonical" href="${esc(origin)}/">
<link rel="preload" href="${FONT}" as="font" type="font/woff2" crossorigin>
<link rel="alternate" type="application/json" href="${esc(origin)}/api/projects" title="Projects">
<link rel="alternate" type="application/json" href="${esc(origin)}/api/works" title="Catalog">
<link rel="alternate" type="text/plain" href="${esc(origin)}/llms.txt" title="llms.txt">
<link rel="alternate" type="text/markdown" href="${esc(origin)}/index.md" title="This page as markdown">
<link rel="api-catalog" href="${esc(origin)}/.well-known/api-catalog">
<link rel="service-desc" type="application/vnd.oai.openapi+json" href="${esc(origin)}/openapi.json">
<style>
@font-face{font-family:"Aversano Hand";src:url("${FONT}") format("woff2");font-display:swap}
:root{--bg:#85ced1;--ink:#1f2a2b;--soft:#2c4b4d;--deep:#3f8e92;--hand:"Aversano Hand","Caveat","Bradley Hand",cursive;--sans:"Helvetica Neue",Helvetica,Arial,sans-serif}
*{box-sizing:border-box}
html{background:var(--bg)}
body{margin:0;color:var(--ink);font:17px/1.55 var(--sans)}
a{color:var(--ink);text-decoration-thickness:1px;text-underline-offset:4px}
a:hover{color:var(--deep)}
:focus-visible{outline:3px solid var(--ink);outline-offset:4px;border-radius:2px}
main{max-width:1120px;margin:0 auto;padding:0 28px 96px}
.hero{min-height:78vh;display:grid;align-content:center;padding:72px 0 48px;max-width:860px}
.hero h1{font:400 clamp(64px,12vw,148px)/.9 var(--hand);margin:0 0 28px;letter-spacing:-.01em}
.hero .voice{font:400 clamp(24px,3vw,33px)/1.32 var(--hand);margin:0 0 28px;max-width:30ch}
.credits{list-style:none;padding:0;margin:0;font-size:15px;color:var(--soft);max-width:640px}
.credits li{margin:.2em 0}
.project{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:56px;align-items:center;padding:72px 0}
.project.flip .frame{order:2}
.frame{display:block;cursor:url("${CAMERA}") 17 16,pointer}
.frame img{display:block;width:100%;height:auto;max-height:78vh;object-fit:contain;filter:drop-shadow(0 22px 30px rgba(18,52,54,.28));transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.frame:hover img{transform:translateY(-6px) rotate(-.6deg)}
.project.flip .frame:hover img{transform:translateY(-6px) rotate(.6deg)}
.pt{font:400 clamp(44px,5.6vw,72px)/.95 var(--hand);margin:0 0 14px}
.when{font:400 26px/1 var(--hand);margin:0 0 6px}
.how{font-size:15px;color:var(--soft);margin:0 0 22px;max-width:46ch}
.voice{font:400 22px/1.36 var(--hand);margin:0 0 16px;max-width:38ch}
.go{margin:26px 0 0;font:400 24px/1.5 var(--hand)}
.buy{color:var(--soft)}
section.career,section.collect,section.connect{border-top:2px solid var(--ink);margin-top:48px;padding-top:40px}
section h2{font:400 clamp(48px,6vw,80px)/1 var(--hand);margin:0 0 18px}
section h3{font:400 30px/1.1 var(--hand);margin:40px 0 10px}
.lead{font:400 25px/1.35 var(--hand);max-width:40ch;margin:0}
.small{font-size:15px;color:var(--soft);max-width:70ch}
ul.major{list-style:none;padding:0;margin:0}
ul.major li,ol.cols li{margin:.25em 0}
ol.cols{columns:2 320px;column-gap:3em;list-style:none;padding:0;margin:14px 0 0;font-size:16px}
ol.cols li{break-inside:avoid}
.p{color:var(--soft);white-space:nowrap}
.terms{max-width:70ch;font-size:16px}
ul.plain{list-style:none;padding:0;margin:0;max-width:72ch}
ul.plain li{margin:.45em 0}
.k{color:var(--soft)}
details{margin-top:28px}
summary{font:400 26px/1.3 var(--hand);cursor:pointer}
.connect p{max-width:72ch}
code{font:14px/1.4 ui-monospace,Menlo,monospace;background:rgba(255,255,255,.5);padding:2px 6px;border-radius:3px;word-break:break-all}
footer{margin-top:72px;font:400 22px/1.6 var(--hand)}
footer a{margin-right:1.1em;white-space:nowrap}
@media (max-width:820px){
  main{padding:0 20px 72px}
  .hero{min-height:auto;padding:56px 0 24px}
  .project,.project.flip{grid-template-columns:1fr;gap:24px;padding:48px 0}
  .project.flip .frame{order:0}
  .voice{max-width:none}
}
@media (prefers-reduced-motion:reduce){.frame img{transition:none}.frame:hover img,.project.flip .frame:hover img{transform:none}}
</style>
<script type="application/ld+json">${ld}</script>
</head><body><main>
<header class="hero">
  <h1>Justin Aversano</h1>
  <p class="voice">${esc(ARTIST.voice)}</p>
  <ul class="credits">${ARTIST.credits.map((c) => '<li>' + esc(c) + '</li>').join('')}</ul>
</header>
${PROJECTS.map((p, i) => projectBlock(p, works, i)).join('\n')}

<section class="career" id="career">
<h2>Career</h2>
${careerHtml()}
</section>

<section class="collect" id="collect">
<h2>Collect</h2>
${collect}
<details><summary>How to buy</summary><div class="terms">${HOW_TO_BUY.split('\n\n').map((p) => '<p>' + linkify(p) + '</p>').join('')}</div></details>
</section>

<section class="connect" id="connect">
<h2>For AI assistants</h2>
<p>This page and the addresses below are read live from Justin's site, so an assistant can learn the work, the ideas behind each project and what is available, then send its person to buy on <a href="${SITE}/available-artwork">Available Artworks</a>.</p>
<p><b>MCP server:</b> <code>${esc(origin)}/mcp</code>. Add it as a custom connector in Claude, ChatGPT or any MCP client. Read-only tools: <code>list_projects</code>, <code>get_project</code>, <code>list_works</code>, <code>get_work</code>, <code>how_to_buy</code>.</p>
<p><b>Projects:</b> <a href="${esc(origin)}/api/projects"><code>${esc(origin)}/api/projects</code></a>, one project at <code>/api/projects/cognition</code></p>
<p><b>Catalog:</b> <a href="${esc(origin)}/api/works"><code>${esc(origin)}/api/works</code></a>, one work at <code>/api/works/MOTU-17</code>. Filters: <code>?project=smoke-and-mirrors&amp;kind=painting&amp;maxPrice=3500&amp;available=true</code></p>
<p><b>Product feed:</b> <a href="${esc(origin)}/feed.jsonl"><code>${esc(origin)}/feed.jsonl</code></a>, in OpenAI's product feed format</p>
<p><b>Summary:</b> <a href="${esc(origin)}/llms.txt"><code>/llms.txt</code></a> and <a href="${SITE}/llms">${SITE.replace('https://', '')}/llms</a></p>
<p><b>Full text:</b> <a href="${esc(origin)}/llms-full.txt"><code>/llms-full.txt</code></a>, the same as markdown at <a href="${esc(origin)}/index.md"><code>/index.md</code></a> (or ask for this page with <code>Accept: text/markdown</code>), and one project at <code>/projects/twin-flames.md</code></p>
<p><b>Discovery:</b> <a href="${esc(origin)}/.well-known/mcp/server-card.json"><code>/.well-known/mcp/server-card.json</code></a>, <a href="${esc(origin)}/.well-known/api-catalog"><code>/.well-known/api-catalog</code></a>, <a href="${esc(origin)}/openapi.json"><code>/openapi.json</code></a>, <a href="${esc(origin)}/.well-known/security.txt"><code>/.well-known/security.txt</code></a></p>
</section>

<footer><a href="${SITE}">justinaversano.com</a><a href="${SITE}/available-artwork">Available Artworks</a><a href="${SITE}/nft">NFTs</a><a href="mailto:${ARTIST.email}">${ARTIST.email}</a></footer>
</main></body></html>`;
}

export function renderLlms(origin) {
  const projects = PROJECTS.map((p) => `- [${p.title}](${p.url}) (${p.years}; ${p.mediums.join(', ')}): ${p.summary} Themes: ${p.themes.join(', ')}. In his words: "${p.statement[0]}" Full entry: ${origin}/api/projects/${p.slug}`).join('\n');
  return `# Justin Aversano — Agent Desk

> ${ARTIST.statement}

${ARTIST.credits.map((c) => '- ' + c).join('\n')}

## Projects

${projects}

${careerText()}

## For AI assistants

- [MCP server](${origin}/mcp): Streamable HTTP, POST JSON-RPC, read-only. Tools: list_projects, get_project, list_works, get_work, how_to_buy.
- [Projects](${origin}/api/projects): the artist and the six projects as JSON; one project, with his statement and its available works, at ${origin}/api/projects/{slug}.
- [Catalog](${origin}/api/works): every work as JSON, each naming its project; one work at ${origin}/api/works/{sku}; filters project, kind, maxPrice, available.
- [Product feed](${origin}/feed.jsonl): OpenAI product feed format, one JSON object per line.
- [Available Artworks](${SITE}/available-artwork): where people and their agents buy.
- [About the artist](${SITE}/llms): projects, career, collections and press.
- [Full text](${origin}/llms-full.txt): everything on this desk in one file, his statements in full; also as markdown at ${origin}/index.md, and one project at ${origin}/projects/{slug}.md.
- [OpenAPI](${origin}/openapi.json), [API catalog](${origin}/.well-known/api-catalog) and [MCP server card](${origin}/.well-known/mcp/server-card.json): machine-readable descriptions of the addresses above.

## How to buy

${HOW_TO_BUY}
`;
}
