// Justin Aversano's six projects. Every statement is his own text from his project pages on
// justinaversano.com; summaries are his site's own descriptions. Themes are short labels for ideas
// those texts state. Order follows the project grid on his homepage.
const SITE = 'https://www.justinaversano.com';
const CDN = 'https://images.squarespace-cdn.com/content/v1/528fb795e4b01418db7c772f/';
const img = (path) => CDN + path + '?format=1000w';

export const ARTIST = Object.freeze({
  name: 'Justin Aversano',
  url: SITE,
  city: 'New York',
  statement: 'Justin Aversano is an artist based in New York, rooted in photography. He works across film, Polaroids, silkscreens, painting, video, installation and AI. His work is about people: the bonds between us, the love and loss we carry, and how we heal.',
  voice: "I'm an artist rooted in photography. I work across film, Polaroids, silkscreen, painting, video, installation and AI, and my work is about people: the bonds between us, the love and loss we carry, and how we heal.",
  credits: [
    'BFA in Photography, School of Visual Arts, New York, 2014',
    "Twin Flames is at the Los Angeles County Museum of Art (LACMA): in the Cozomo de' Medici gift of 2023, and among the works offered in LACMA's landmark gift of digital art announced in October 2026",
    'The Smoke and Mirrors book is in the library of The Museum of Modern Art (MoMA), New York',
    "Christie's and Sotheby's, 2021 to 2025, including $1,100,000 at Christie's in 2021",
  ],
  sameAs: [
    SITE,
    'https://x.com/justinaversano',
    'https://www.instagram.com/justinaversano',
    'https://www.linkedin.com/in/justinaversano',
    'https://www.youtube.com/@justinaversano5282',
    'https://www.tiktok.com/@justinaversano',
    'https://en.wikipedia.org/wiki/Justin_Aversano',
  ],
  email: 'justin@justinaversano.com',
  born: '1992-09-23',
});

// His career, as confirmed by him on December 15, 2026 (the fact sheet). Newest first.
export const CAREER = Object.freeze({
  exhibitions: [
    { when: 'November 11 to 28, 2026', start: '2026-11-11', end: '2026-11-28', title: 'Moments of the Unknown: Enter Through the Thrift Shop', venue: '60 East 11th Street, New York', kind: 'Solo', note: 'an artist-run takeover of the building with Fondazione Aversano' },
    { when: 'November 2026', start: '2026-11', title: 'Paris Photo', venue: 'Paris', kind: 'Group', note: 'group show curated by Grida' },
    { when: 'June 10 to July 11, 2026', start: '2026-06-10', end: '2026-07-11', title: 'Moments of the Unknown', venue: 'Nguyen Wahed, New York', kind: 'Solo', url: 'https://www.lerandom.art/editorial/justin-aversano-on-heart-and-light' },
    { when: '2025', start: '2025', title: 'Moments of the Unknown', venue: 'Glitch Gallery, Marfa, Texas', kind: 'Solo', url: 'https://decrypt.co/345942/moments-unknown-justin-aversano-debuts-globetrotting-love-letter-humanity' },
    { when: '2025', start: '2025', title: 'Group show curated by Frank Flux', venue: 'Guatemala', kind: 'Group', note: 'with a nonprofit, showing Atlas' },
    { when: '2024', start: '2024', title: 'Intro-Spective: Trust the Process', venue: 'Francisco Carolinum Linz, Austria', kind: 'Solo museum', note: 'over 600 works from four projects, curated by Marlene Corburn', url: 'https://nftnow.com/features/justin-aversano-intro-spective-exhibition-francisco-carolinum-linz/' },
    { when: 'November 2023', start: '2023-11', title: 'Paris Photo', venue: 'Paris', kind: 'Group', note: 'with La Collection, curated by Marlene Corburn' },
    { when: '2023', start: '2023', title: 'Smoke and Mirrors', venue: 'Expanded.Art', kind: 'Solo', note: 'with Anika Meier' },
    { when: 'May 18 to 31, 2019', start: '2019-05-18', end: '2019-05-31', title: 'Twin Flames', venue: 'Superchief Gallery, New York', kind: 'Solo' },
  ],
  programs: ['LACMA Art + Technology Lab', 'Dataland residency', 'Heft Gallery'],
  organizations: [
    { name: 'Fondazione Aversano', role: 'Founder and president', years: 'April 2025 to present', founded: '2025-04', url: 'https://fondazioneaversano.org', about: 'A 501(c)(3) nonprofit that funds and collects the work of artists, funded in part by half of his own art sales. Its first round, 50 States 50 Artists, gave $67,000 to 50 artists, one in every US state. Next is Global Gallery: work from artists in 200 countries, starting in 2027.' },
    { name: 'Quantum Art', role: 'Co-founder and CEO', years: 'November 2021 to March 2024', founded: '2021', url: 'https://quantum.art', about: 'An Ethereum-based platform for photography and digital art, co-founded with Kris Graves, Alexx Shadow and Jonas Lamis. It raised a $7.5 million Series A led by True Ventures in 2022 and opened Quantum Space LA in Santa Monica.' },
    { name: 'SaveArtSpace', role: 'Co-founder', years: '2015 to 2023', founded: '2015', url: 'https://www.saveartspace.org', about: 'A nonprofit that turns advertising space into public art.' },
    { name: 'Brooklyn Lightroom', role: 'Owner', years: '2014 to 2020', founded: '2014', about: 'Fine art printing up to 44 inches, film scanning and photography in New York.' },
  ],
  process: [
    'Each project uses a new medium, and he returns to the same people over years: he photographed the Safarani twins for Twin Flames in 2018 and again in 2023.',
    'Cameras and film: 8x10 large format, wet-plate tintypes, Super 8, a Bolex 16mm camera, Polaroid, and three film formats for Twin Flames.',
    'Moments of the Unknown paintings: a Super 8 frame enhanced with AI, hand-painted color layers, then a final black layer silkscreened by hand on 30 x 40 inch canvas. Each painting has its own journal entry.',
    'Smoke and Mirrors Tarot Scrolls: 780 silkscreen prints in black ink on papyrus, 10 of each of the 78 portraits.',
    'AI: Midjourney built from his own photographs (Atlas); StyleGAN with Bård Ionson (Future).',
  ],
  press: [
    { outlet: 'Decrypt', about: 'Quantum Art raises $7.5 million', url: 'https://decrypt.co/92463/justin-aversano-quantum-art-ethereum-nft-platform-7-5m' },
    { outlet: 'nft now', about: 'Intro-Spective in Linz, September 2024', url: 'https://nftnow.com/features/justin-aversano-intro-spective-exhibition-francisco-carolinum-linz/' },
    { outlet: 'Le Random', about: 'Justin Aversano on heart and light, July 2026', url: 'https://www.lerandom.art/editorial/justin-aversano-on-heart-and-light' },
    { outlet: 'Decrypt', about: 'Moments of the Unknown', url: 'https://decrypt.co/345942/moments-unknown-justin-aversano-debuts-globetrotting-love-letter-humanity' },
  ],
});

export const PROJECTS = Object.freeze([
  {
    slug: 'twin-flames',
    title: 'Twin Flames',
    start: '2017-05-28', end: '2018-07-18', years: '2017–2018',
    mediums: ['Photography on three film formats', 'Cyanotype'],
    themes: ['twins', 'identity', 'kinship', 'family', 'portraiture'],
    summary: "Justin Aversano's portrait series of 100 sets of twins, made on three film formats from 2017 to 2018, about identity, kinship and the bond between twins.",
    statement: [
      'Twin Flames is my homage to my fraternal twin. Over fourteen months I photographed 100 sets of twins on three film formats, looking for what passes between two people who came into the world together. Some pairs mirror each other; some pull in opposite directions. All of them live inside a bond most of us can only imagine.',
      'The series is about identity and kinship: how we become ourselves beside someone who has known us from the start, and how twins have been seen across cultures, past and present.',
    ],
    url: SITE + '/twinflames',
    image: img('c4b539c0-19f3-4254-99f5-8cebee96daa3/Twin+Flames+1+-+Ali+and+Gilli+Glatt+-+Justin+Aversano.jpg'),
    imageAlt: 'Twin Flames 1, Ali and Gilli Glatt',
  },
  {
    slug: 'smoke-and-mirrors',
    title: 'Smoke and Mirrors',
    start: '2018-08-07', end: '2021-10-04', years: '2018–2021',
    mediums: ['Black and white photography', 'Art book with a Polaroid tarot deck', 'Tarot scrolls, black ink on papyrus'],
    themes: ['tarot', 'archetypes', 'magic', 'mysticism', 'portraiture'],
    summary: '78 black and white portraits of artists, astrologers, psychics and tarot readers, each embodying a tarot card. Now a book with a Polaroid tarot deck.',
    statement: [
      'Smoke and Mirrors is my portrait of the tarot. Over three years I photographed 78 artists, astrologers, psychics, tarot readers and other mystics from around the world, each one embodying a card: the Major Arcana from The Fool to The World, then the suits of Staffs, Swords, Cups and Coins.',
      'I wanted to find the archetypes in real people, and the magic that lives in ordinary lives. Each portrait carries a short haiku on the meaning of its card.',
    ],
    url: SITE + '/smokeandmirrors',
    image: img('1615696484162-FNGP77H8NFHWGVUZD2PF/high+priestess.jpg'),
    imageAlt: 'The High Priestess, from Smoke and Mirrors',
  },
  {
    slug: 'atlas',
    title: 'Atlas',
    start: '2023-11-29', end: '2024-07-31', years: '2023–2024',
    mediums: ['Artificial intelligence (Midjourney)', 'Photography'],
    themes: ['artificial intelligence', 'bias', 'how machines see us', 'the world', 'portraiture'],
    summary: "Atlas is an AI portrait series with one portrait for each of the 198 countries on Earth, made from Justin Aversano's photography to ask how AI sees us.",
    statement: [
      'Atlas asks how artificial intelligence sees us. I made one portrait for each of the 198 countries on Earth in Midjourney, each starting from the same plain prompt with my name in it: “A Justin Aversano photographic portrait of an Italian in Italy,” and so on around the world.',
      'What came back is a map of the data these systems are built on. Every portrait raises the same questions: whose faces fill the corporate databases, what biases sit inside them, and how a machine decides what a person from a place looks like.',
    ],
    url: SITE + '/atlas',
    image: img('1727480997938-G9KAOBQ54MB7LSSMJCPX/4.+Andorra.png'),
    imageAlt: 'Andorra, from Atlas',
  },
  {
    slug: 'every-day-is-a-gift',
    title: 'Every Day is a Gift',
    start: '2012-09-22', end: '2013-09-21', years: '2012–2013',
    mediums: ['Polaroid'],
    themes: ['birthdays', 'time', 'mortality', 'gratitude', 'New York'],
    summary: 'Polaroid portraits of people photographed on their birthdays, one for every day of the year, made in New York from 2012 to 2013 by Justin Aversano.',
    statement: [
      'Over one year I photographed people on their birthdays, one Polaroid for each day of the calendar. A birthday is the one day that belongs to you alone, and it is also shared with millions of strangers.',
      'Each portrait marks the day someone arrived in the world. Together they make a year of people: a reminder that we all begin the same way, that none of us stays forever, and that every day we get is a gift.',
    ],
    url: SITE + '/everydayisagift',
    image: img('1588675961538-PIC9Y2P9A7SWT46VNONW/BD_WK_1_9_24.jpg'),
    imageAlt: 'A birthday Polaroid from Every Day is a Gift',
  },
  {
    slug: 'cognition',
    title: 'Cognition',
    start: '2014-05-17', end: '2015-05-16', years: '2014–2015',
    mediums: ['Mixed media: photography, paint, drawing and sculpture'],
    themes: ['grief', 'healing', 'loss of his mother', 'free association'],
    summary: 'A year-long mixed-media series layering photography, painting, sculpture and drawing, made by Justin Aversano after the loss of his mother.',
    statement: [
      'I made Cognition in the year after my mother passed. I worked by free association, layering photographs with paint, drawing and sculpture, and let each piece go where it needed to. It was less about making paintings than about staying with grief and letting it move through my hands.',
      'That year taught me that making art can be a way of healing. It also changed what I thought a painting could be.',
    ],
    url: SITE + '/cognition',
    image: img('1442315556113-34BQ9L6FI2U7FZJ51X6L/2.JPG'),
    imageAlt: 'Cognition No. 2',
  },
  {
    slug: 'moments-of-the-unknown',
    title: 'Moments of the Unknown',
    start: '2023-04-08', end: '2024-04-07', years: '2023–2024',
    mediums: ['Super 8 film', 'Painting: acrylic and silkscreen on canvas', 'Polaroid', 'Artificial intelligence', 'Augmented reality', 'Podcast'],
    themes: ['humanity', 'travel', 'time capsule', 'connection', 'the Voyager Golden Record'],
    summary: 'A cinematic portrait of humanity: ten-second Super 8 portraits made over 366 days on all seven continents, set to the sounds of the Voyager Golden Record.',
    statement: [
      'Moments of the Unknown is a cinematic portrait of humanity. For 366 days I traveled the seven seas and all seven continents with a Super 8 camera, making a ten-second portrait of someone new each day. Together they form an hour-long film of people from everywhere, set to the sounds of the Voyager Golden Record.',
      'The project grew from two records of who we are: Edward Steichen’s The Family of Man in 1955, and the Golden Record that Carl Sagan’s team sent into space aboard Voyager in 1977. I wanted to make one for now, on an obsolete film stock and with the newest tools we have, as a time capsule of Earth for whoever comes after us, here or out there.',
      'At its heart it is simple: to see the light in other people.',
    ],
    url: SITE + '/moments-of-the-unknown',
    image: img('720fcde5-7b73-45d2-996d-eefa2a8a2b21/Enter-Through-the-Thrift-Shop-2-Present.jpg'),
    imageAlt: 'Present, Moments of the Unknown, installed at Enter Through the Thrift Shop, New York',
  },
].map((p) => Object.freeze(p)));

const PROJECT_BY_SKU = {
  PRESENT: 'moments-of-the-unknown',
  SQ6303219: 'moments-of-the-unknown',
  SQ6446457: 'moments-of-the-unknown',
  SQ5332183: 'smoke-and-mirrors',
  SQ6051242: 'smoke-and-mirrors',
  SQ3151278: 'twin-flames',
};

export function projectOf(sku) {
  if (/^MOTU-\d+$/.test(sku)) return 'moments-of-the-unknown';
  return PROJECT_BY_SKU[sku] || null;
}

export const findProject = (slug) => PROJECTS.find((p) => p.slug === String(slug || '').toLowerCase()) || null;

const forSale = (p, works) => works.filter((w) => w.project === p.slug && w.available);

export function projectSummary(p, works = []) {
  const live = forSale(p, works);
  const prices = live.map((w) => w.priceUsd).filter((n) => n != null);
  const { statement, imageAlt, ...rest } = p;
  return { ...rest, availableWorks: live.length, fromUsd: prices.length ? Math.min(...prices) : null };
}

export function projectDetail(p, works = [], summarise = (w) => w) {
  return { ...p, works: forSale(p, works).map(summarise) };
}
