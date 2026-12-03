/**
 * Placeholder content for the Hallola app, taken word for word from the Week 8 Figma screens
 * (page "Week 8 Build Clean Up"). Everything here is replaced by Supabase data later.
 * Images: only the photos that exist in the Figma file are real; the rest are labeled
 * placeholders that say what belongs there.
 */
import type { ImageSourcePropType } from 'react-native';

/* ----------------------------------------------------------------- People */

export type Person = {
  name: string;
  /** Craft · place, as shown under the name. */
  about: string;
  photo?: ImageSourcePropType;
};

export const people = {
  rosa: { name: 'Rosa Diaz', about: 'Costumes · Berkeley', photo: require('../../assets/people/rosa.png') },
  sam: { name: 'Sam Ortega', about: 'Ortega Props · Oakland · Professional' },
  dani: { name: 'Dani Sato', about: 'Wigs · San Francisco' },
  dev: { name: 'Dev Patel', about: 'Props · Oakland' },
  ana: { name: 'Ana Lopez', about: 'Wings and creatures · Alameda' },
  marisol: { name: 'Marisol M.', about: 'Oakland' },
  alex: { name: 'Alex Rivera', about: 'Cosplay · San Jose' },
} satisfies Record<string, Person>;

export type PersonId = keyof typeof people;

/** The fit models Marisol has added: the people (and pet) she makes costumes for. */
export const fitModels = [
  { id: 'mia', name: 'Mia', detail: 'Measured Oct 12', figure: 'child' as const },
  { id: 'leo', name: 'Leo', detail: 'Re-measure soon', figure: 'child' as const },
  { id: 'marisol', name: 'Marisol', detail: 'Measured Sep', figure: 'hourglass' as const },
  { id: 'lola', name: 'Lola', detail: 'Dog · measured Oct', figure: 'dog' as const },
];

export const fitModelById = (id: string) => fitModels.find((f) => f.id === id) ?? fitModels[0];

/* ------------------------------------------------------------------ Photos */

export const photos = {
  fairyWings: require('../../assets/onboarding/butterfly-wings.jpg') as ImageSourcePropType,
  /** Rosa's sketch for Mia's fairy costume, sent with the quote (C4). */
  fairySketch: require('../../assets/projects/fairy-sketch.jpg') as ImageSourcePropType,
  /** Marisol's Vigilante sketch, marked up in MU1. */
  vigilanteSketch: require('../../assets/projects/vigilante-sketch.jpg') as ImageSourcePropType,
};

/** Look boards Marisol has made (LB1). */
export const lookBoards = [
  { id: 'fairy-wings', title: 'Fairy wings · look board', detail: '2 pieces · references and notes' },
  { id: 'vigilante', title: 'Vigilante · look board', detail: '5 pieces · 9 pictures and notes' },
];

/* ------------------------------------------------------------------- Posts */

export type Post = {
  id: string;
  author: PersonId;
  /** Craft · place · when, as shown in the feed. */
  meta: string;
  /** The tag over the picture. */
  kind?: string;
  /** Feed caption. */
  blurb: string;
  image?: ImageSourcePropType;
  imageLabel: string;
  /** Post detail. */
  title: string;
  note?: string;
  description: string;
  materials: string[];
  steps: string[];
  tools: string[];
  time: string;
  comments: number;
  themes: string[];
  crafts: string[];
  level: 'Beginner' | 'Intermediate' | 'Advanced';
};

const ROSA_DETAIL = 'Costumes · Berkeley · 14 commissions · 4.9 ★ (31)';

export const posts: Post[] = [
  {
    id: 'fairy-wings',
    author: 'rosa',
    meta: 'Costumes · Berkeley · 2h',
    blurb: 'Hand-painted fairy wings with a mandala border and gems. Commissions open for November.',
    image: photos.fairyWings,
    imageLabel: 'Painted fairy wings',
    title: 'Painted fairy wings',
    note: 'This is the full adult version, about 35 hours of work. Simpler kid-size wings start around $50.',
    description:
      'Hand-painted fairy wings: printed cotton stretched over shaped wire, with a teal mandala border, gems and a shimmer finish. Soft elastic straps hold them on, and they fold flat for travel.',
    materials: ['Printed cotton panels', 'Galvanized wire (the frame)', 'Fabric paint and shimmer', 'Rhinestones and gems', 'Elastic straps', 'Clear sealant'],
    steps: ['Wing shapes sketched full size', 'Wire bent to the outline', 'Fabric stretched over the wire', 'Mandala border painted by hand', 'Gems glued, then sealed'],
    tools: ['Pliers and wire cutters', 'Fabric scissors', 'Paintbrushes', 'Hot glue gun', 'Sewing machine'],
    time: 'About 35 hours, over 2 weeks',
    comments: 12,
    themes: ['Halloween', 'Fantasy'],
    crafts: ['Painting', 'Sewing'],
    level: 'Advanced',
  },
  {
    id: 'anime-wig',
    author: 'dani',
    meta: 'Wigs · San Francisco · 5h',
    kind: 'Wig',
    blurb: 'Took this lace-front from flat to anime spikes with Got2b and a steamer.',
    imageLabel: 'Wig',
    title: 'Spiky anime wig',
    // No detail screen in Figma for this post: the detail shows the feed caption only.
    description: 'Took this lace-front from flat to anime spikes with Got2b and a steamer.',
    materials: [],
    steps: [],
    tools: [],
    time: '',
    comments: 9,
    themes: ['Anime'],
    crafts: ['Wigs'],
    level: 'Intermediate',
  },

  {
    id: 'glowing-mushroom',
    author: 'rosa',
    meta: 'Costumes · Berkeley · 5h',
    kind: 'Costume',
    blurb: 'Felt toadstool cap lit from inside, with a gathered-collar tunic. Glows for five hours on AA batteries.',
    imageLabel: 'Glowing mushroom',
    title: 'Glowing mushroom',
    description:
      'A red toadstool cap with white felt spots, lit from inside with warm LEDs, and a matching cream tunic with a ruffled red collar and little mushroom appliqués. The battery pack clips to the belt, so the cap glows for about five hours.',
    materials: ['EVA foam dome (the cap)', 'Red and white felt', 'Warm white LED string', 'AA battery pack, clips to belt', 'Cream cotton tunic', 'Red cotton collar, gathered', 'Elastic chin strap'],
    steps: ['Foam dome heat-shaped, then covered in felt', 'Spots cut and glued by hand', 'Lights threaded inside the cap', 'Tunic sewn with a gathered collar', 'Mushroom appliqués hand-stitched'],
    tools: ['Heat gun', 'Hot glue gun', 'Sewing machine', 'Rotary cutter and mat', 'Hand needles'],
    time: 'About 18 hours, over 1 week',
    comments: 6,
    themes: ['Halloween', 'Fantasy'],
    crafts: ['Sewing', 'Foam'],
    level: 'Intermediate',
  },

  {
    id: 'fox-mask',
    author: 'sam',
    meta: 'Props · Oakland · 8h',
    kind: 'Mask',
    blurb: 'Fox mask: heat-formed EVA over a 3D-printed base, weathered to look like old porcelain.',
    imageLabel: 'Fox mask',
    title: 'Fox mask',
    // No detail screen in Figma for this post: the detail shows the feed caption only.
    description: 'Fox mask: heat-formed EVA over a 3D-printed base, weathered to look like old porcelain.',
    materials: [],
    steps: [],
    tools: [],
    time: '',
    comments: 17,
    themes: ['Horror', 'Fantasy'],
    crafts: ['Foam', '3D printing', 'Painting'],
    level: 'Advanced',
  },

  {
    id: 'bumblebee-cat',
    author: 'rosa',
    meta: 'Pet costumes · Berkeley · 1d',
    kind: 'Pet costume',
    blurb: 'A bumblebee vest that comes off in seconds. Tested on one very patient cat.',
    imageLabel: 'Bumblebee cat',
    title: 'Bumblebee cat',
    description:
      "A striped knit vest in black and yellow with tiny sheer wings on a soft harness, plus a headband with pom-pom antennae. It's stretchy and light so the cat can move and lie down, and it closes with a soft hook-and-loop strip so it comes off in seconds.",
    materials: ['Black and yellow stretch knit', 'Sheer yellow organza wings', 'Light wire wing frame', 'Soft elastic harness', 'Hook-and-loop closure', 'Headband with pom-pom antennae'],
    steps: ['Vest sewn with a stretch stitch', 'Wings wired, then covered in organza', "Harness sized to the cat's chest", 'Antennae glued to a soft headband'],
    tools: ['Sewing machine', 'Serger', 'Wire cutters', 'Hot glue gun'],
    time: 'About 6 hours',
    comments: 14,
    themes: ['Halloween'],
    crafts: ['Sewing'],
    level: 'Beginner',
  },
  {
    id: 'dragon-wings',
    author: 'ana',
    meta: 'Wings and creatures · Alameda · 1d',
    kind: 'Wings',
    blurb: 'Dragon wings on a leather harness, finished and ready to ship. Also open to swaps for Worbla.',
    imageLabel: 'Dragon wings',
    title: 'Dragon wings',
    // No detail screen in Figma for this post: the detail shows the feed caption only.
    description: 'Dragon wings on a leather harness, finished and ready to ship. Also open to swaps for Worbla.',
    materials: [],
    steps: [],
    tools: [],
    time: '',
    comments: 8,
    themes: ['Fantasy'],
    crafts: ['Leather'],
    level: 'Advanced',
  },

  {
    id: 'owl-wings',
    author: 'rosa',
    meta: 'Creatures · Berkeley · 2d',
    kind: 'Wings',
    blurb: 'Owl wings, every feather cut and stitched by hand. They open when the arms lift.',
    imageLabel: 'Owl wings and hood',
    title: 'Owl wings and hood',
    description:
      'Layered feather wings in brown, tan and cream felt, every feather cut and stitched by hand onto a canvas base, with a matching owl hood with ear tufts. Faux-leather straps hold the wings on the shoulders, and loops at the tips let them open when the arms lift.',
    materials: ['Brown, tan and cream felt', 'Canvas wing base', 'Faux-leather straps and buckles', 'Wrist loops', 'Foam-lined owl hood', 'Felt ear tufts'],
    steps: ['Feathers cut in four sizes', 'Stitched row by row, tips first', 'Straps riveted to the wing base', 'Hood shaped over foam and lined'],
    tools: ['Sewing machine', 'Rotary cutter and mat', 'Hand needles', 'Leather punch', 'Hot glue gun'],
    time: 'About 30 hours, over 2 weeks',
    comments: 9,
    themes: ['Halloween', 'Fantasy'],
    crafts: ['Sewing', 'Leather'],
    level: 'Intermediate',
  },

];

export const postById = (id: string) => posts.find((p) => p.id === id) ?? posts[0];
export const postDetail = (p: Post) => (p.author === 'rosa' ? ROSA_DETAIL : `${people[p.author].about} · 4.8 ★`);

/** "New near you" strip on Discover. */
export const nearYou = [
  { id: 'foam-offcuts', tag: 'Swap', title: 'EVA foam offcuts, 10mm', meta: 'Dev Patel · 2 mi · wants paint', fact: 'Pickup this week', label: 'Materials' },
  { id: 'anime-wig-tutorial', tag: 'Tutorial', title: 'Spiky anime wig, from a flat lace-front', meta: 'Dani Sato · 6 steps · beginner', label: 'Tutorial' },
];

/* --------------------------------------------------------------- Filters */

export const THEMES = ['Halloween', 'Fantasy', 'Sci-fi', 'Horror', 'Renaissance', 'Anime', 'Superheroes', 'Steampunk', 'Historical', 'Haunted house'];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const CRAFTS = ['Sewing', 'Foam', 'Painting', 'Wigs', 'Makeup', 'Leather', '3D printing', 'Electronics', 'Props'];
export const PRICES = ['Under $50', '$50–$150', '$150–$400', '$400+'];

/* ---------------------------------------------------------------- Market */

export type Listing = {
  id: string;
  kind: 'For sale' | 'Swap' | 'Free';
  title: string;
  /** Short title for receipts: "1960s velvet, 3 yd". */
  short: string;
  seller: PersonId;
  /** Under the title in lists. */
  meta: string;
  /** The key fact in lists: delivery or pickup. */
  fact: string;
  price?: number;
  label: string;
  section: 'collections' | 'swaps';
  /** Listing page details (M2, M3). */
  facts?: { label: string; value: string }[];
  wants?: string[];
  about?: string;
  sellerDetail?: string;
  swapNote?: string;
};

export const listings: Listing[] = [
  {
    id: 'velvet',
    kind: 'For sale',
    title: '1960s velvet, 3 yd, emerald',
    short: '1960s velvet, 3 yd',
    seller: 'dani',
    meta: 'Dani Sato',
    fact: 'Ships in 1–2 days · or pickup',
    price: 45,
    label: 'Fabric',
    section: 'collections',
    facts: [
      { label: 'Condition', value: 'Unused, from a deadstock bolt' },
      { label: 'Width', value: '54 in' },
      { label: 'Handover', value: 'Ship $8 · or pickup in SF' },
      { label: 'Delivery', value: 'Ships in 1–2 days · arrives in 3–5' },
    ],
    about: 'Found in a theater clear-out. Heavy drape, great for capes and royalty. No fading.',
    sellerDetail: 'Wigs and sewing · SF · 4.9 ★ (38)',
    swapNote: 'Also open to swaps: Dani would take wig supplies.',
  },
  {
    id: 'vigilante-armor',
    kind: 'For sale',
    title: 'Blue-and-black vigilante armor, foam',
    short: 'Vigilante armor, foam',
    seller: 'dev',
    meta: 'Dev Patel · Oakland · worn once, like new',
    fact: 'Ships in 2–3 days · or pickup',
    price: 180,
    label: 'Armor',
    section: 'collections',
  },
  {
    id: 'dragon-wings',
    kind: 'For sale',
    title: 'Dragon wings, finished',
    short: 'Dragon wings',
    seller: 'ana',
    meta: 'Ana Lopez · Alameda · worn once',
    fact: 'Ships in 2–3 days',
    price: 180,
    label: 'Wings',
    section: 'collections',
  },
  {
    id: 'foam-offcuts',
    kind: 'Swap',
    title: 'EVA foam offcuts, 10mm',
    short: 'EVA foam offcuts, 10mm',
    seller: 'dev',
    meta: 'Dev Patel · 2 mi · wants acrylic paint',
    fact: 'Pickup this week',
    label: 'Materials',
    section: 'swaps',
    wants: ['Acrylic paint', 'Contact cement', 'Worbla scraps'],
    facts: [
      { label: 'Amount', value: 'About 2 sq ft, mixed pieces' },
      { label: 'Handover', value: 'Pickup · 2 mi away' },
    ],
    sellerDetail: 'Props · Oakland · 4.8 ★ (12)',
  },
  {
    id: 'led-lights',
    kind: 'Free',
    title: 'LED string lights, 2 sets',
    short: 'LED string lights',
    seller: 'ana',
    meta: 'Ana Lopez · 3 mi · free to a good costume',
    fact: 'Pickup this week',
    label: 'Materials',
    section: 'swaps',
    facts: [{ label: 'Handover', value: 'Pickup · 3 mi away' }],
    sellerDetail: 'Wings and creatures · Alameda · 4.7 ★ (18)',
  },
  {
    id: 'foam-clay',
    kind: 'For sale',
    title: 'Foam clay, 4 tubs',
    short: 'Foam clay, 4 tubs',
    seller: 'ana',
    meta: 'Ana Lopez · 6 mi · unopened',
    fact: 'Ships in 1–2 days',
    price: 22,
    label: 'Materials',
    section: 'collections',
  },
];

export const listingById = (id: string) => listings.find((l) => l.id === id) ?? listings[0];

export type Maker = {
  id: PersonId;
  tagline: string;
  stats: string;
  tags: string[];
  range: string;
  /** Commissions page (M5, M5s). */
  detail?: string;
  open?: string;
  makes?: string[];
  prices?: { label: string; value: string }[];
  turnaround?: string;
  kinds?: string[];
};

export const makers: Maker[] = [
  {
    id: 'rosa',
    tagline: 'Costumes, creatures and anything that glows',
    stats: '4.9 ★ (31) · Berkeley · 3 slots in Nov',
    tags: ['Costume', 'Pet costume'],
    range: '$150–$400 · made in 2–3 weeks',
    detail: 'Costumes · Berkeley · 14 commissions · 4.9 ★',
    open: 'Commissions open · 3 slots in November',
    makes: ["Kids' costumes", 'Creatures', 'Glow and LED', 'Pet costumes'],
    prices: [
      { label: 'Simple', value: '$150–$200' },
      { label: 'Detailed', value: '$200–$400' },
      { label: 'Plan only (you build it)', value: '$25–$50' },
    ],
    turnaround: '2–3 weeks · rush +$30',
    kinds: ['Costume', 'Pet costume', 'Prop'],
  },
  {
    id: 'sam',
    tagline: 'Foam armor and props',
    stats: '4.3 ★ (22) · Oakland · 2 slots in Nov',
    tags: ['Armor', 'Mask', 'Prop'],
    range: '$120–$600 · made in 2–3 weeks',
    detail: 'Props · Oakland · 22 commissions · 4.3 ★',
    open: 'Commissions open · 2 slots in November',
    makes: ['Foam armor', 'Props', 'Weathering', 'Helmets'],
    prices: [
      { label: 'Small prop', value: '$120–$200' },
      { label: 'Armor piece', value: '$200–$400' },
      { label: 'Plan only (you build it)', value: '$40' },
    ],
    turnaround: '2–3 weeks · rush +20%',
    kinds: ['Mask', 'Armor', 'Prop'],
  },
  {
    id: 'dani',
    tagline: 'Wigs, styled to order',
    stats: '4.8 ★ (40) · San Francisco · ships',
    tags: ['Wig', 'Tutorial step'],
    range: '$60–$180 · made in 1 week',
  },
  {
    id: 'ana',
    tagline: 'Wings and creature pieces',
    stats: '4.7 ★ (18) · Alameda · 2 slots in Nov',
    tags: ['Wings', 'Mask', 'Costume'],
    range: '$90–$350 · made in 3–4 weeks',
  },
];

export const makerById = (id: string) => makers.find((m) => m.id === id) ?? makers[0];
export const money = (n: number) => `$${n.toFixed(2)}`;
