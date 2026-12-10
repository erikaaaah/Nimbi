/**
 * Placeholder content for the Hallola app, taken word for word from the Week 8 Figma screens
 * (page "Week 8 Build Clean Up"). Everything here is replaced by Supabase data later.
 * Images: only the photos that exist in the Figma file are real; the rest are labeled
 * placeholders that say what belongs there.
 */
import type { ImageSourcePropType } from 'react-native';

import { moreListings, morePosts, owlPost } from './content';
import { lib } from './library';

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
  dani: { name: 'Dani Sato', about: 'Wigs · San Francisco', photo: require('../../assets/app/dani-sato.jpg') },
  dev: { name: 'Dev Patel', about: 'Props · Oakland', photo: require('../../assets/app/dev-patel.jpg') },
  ana: { name: 'Ana Lopez', about: 'Wings and creatures · Alameda', photo: require('../../assets/app/ana-lopez.jpg') },
  marisol: { name: 'Marisol M.', about: 'Oakland', photo: require('../../assets/people/marisol.jpg') },
  alex: { name: 'Alex Rivera', about: 'Cosplay · San Jose', photo: require('../../assets/app/alex-rivera.jpg') },
  june: { name: 'June Park', about: 'Gowns and tailoring · Sacramento' } as Person,
  kai: { name: 'Kai Morgan', about: "Kids' and pet costumes · Fremont" } as Person,
  /** Stand-in buyer for signed-in accounts (the vigilante commission). No photo: shows initials. */
  domino: { name: 'Domino', about: 'Cosplay' } as Person,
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
  /** Discover feed photos (Figma D1, v3). */
  wigWaves: require('../../assets/discover/wig-waves.jpg') as ImageSourcePropType,
  wolfMask: require('../../assets/discover/wolf-mask.jpg') as ImageSourcePropType,
  bumblebeeCat: require('../../assets/discover/bumblebee-cat.jpg') as ImageSourcePropType,
  /**
   * Madison's rhinestone bodysuit photo (the file is named feathered-wings). Reserved for her demo
   * (a new user posting it), so it isn't used on any example profile, post or listing.
   */
  featheredWings: require('../../assets/discover/feathered-wings.jpg') as ImageSourcePropType,
  petalWings: require('../../assets/discover/petal-wings.jpg') as ImageSourcePropType,
  /** Sam's finished Vigilante chest armor (PC1). */
  /** Reserved for Madison's demo (her user flow): not used on example profiles, posts or listings. */
  chestArmor: require('../../assets/projects/vigilante-chest-armor.jpg') as ImageSourcePropType,
  /**
   * Erika's own butterfly wings. Reserved for the demo (a new user adds them to their project or
   * collection), so they don't appear in Discover, the Market or Rosa's work.
   */
  fairyWings: require('../../assets/onboarding/butterfly-wings.jpg') as ImageSourcePropType,
  /** Rosa's sketch for Mia's fairy costume, sent with the quote (C4). */
  fairySketch: require('../../assets/projects/fairy-sketch.jpg') as ImageSourcePropType,
  /** Erika's wing frame with printed cotton. Reserved for her new-project demo: not used on Rosa's screens. */
  wingProgress: require('../../assets/projects/wing-progress.jpg') as ImageSourcePropType,
  /** Marisol's Vigilante sketch. Reserved for Madison's demo; MU1 now marks up the fairy sketch. */
  vigilanteSketch: require('../../assets/projects/vigilante-sketch.jpg') as ImageSourcePropType,
  /** Domino's commission with mj__rose (Madison's demo): her concept sheet, the mask in progress, the finished pieces, and Domino wearing them. */
  dominoConcept: require('../../assets/projects/domino-concept.jpg') as ImageSourcePropType,
  dominoMaskProgress: require('../../assets/projects/domino-mask-progress.jpg') as ImageSourcePropType,
  dominoBackArmor: require('../../assets/projects/domino-back-armor.jpg') as ImageSourcePropType,
  dominoChestArmor: require('../../assets/projects/domino-chest-armor.jpg') as ImageSourcePropType,
  dominoForearmGuards: require('../../assets/projects/domino-forearm-guards.jpg') as ImageSourcePropType,
  dominoMask: require('../../assets/projects/domino-mask.jpg') as ImageSourcePropType,
  dominoEscrimaSticks: require('../../assets/projects/domino-escrima-sticks.jpg') as ImageSourcePropType,
  dominoWearing1: require('../../assets/projects/domino-wearing-1.jpg') as ImageSourcePropType,
  dominoWearing2: require('../../assets/projects/domino-wearing-2.jpg') as ImageSourcePropType,
  /** Market listings (Figma M1–M3). */
  velvet: require('../../assets/market/velvet.jpg') as ImageSourcePropType,
  foamOffcuts: require('../../assets/market/foam-offcuts.jpg') as ImageSourcePropType,
  /** mj__rose's own photo of her leftover foam, for her Swap tab. */
  roseFoamSheets: require('../../assets/market/rose-foam-sheets.jpg') as ImageSourcePropType,
  /** The used paint set Kai offers mj__rose for her foam fabric. */
  kaiPaintSet: require('../../assets/market/kai-paint-set.jpg') as ImageSourcePropType,
  /** Reserved for Madison's demo (her user flow): not used on example profiles, posts or listings. */
  vigilanteArmor: require('../../assets/market/vigilante-armor.jpg') as ImageSourcePropType,
};

/** Look boards Marisol has made (LB1). */
export const lookBoards = [
  { id: 'fairy-wings', title: 'Fairy wings · look board', detail: '2 pieces · references and notes' },
  { id: 'space-cowboy', title: 'Space cowboy · look board', detail: '3 pieces · 6 pictures and notes' },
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
  /** Hidden from Discover and other public feeds. */
  demoOnly?: boolean;
  /** Photo credit, shown under the photo (required for CC BY / BY-SA photos). */
  credit?: string;
};

const ROSA_DETAIL = 'Costumes · Berkeley · 14 commissions · 4.9 ★ (31)';

export const posts: Post[] = [
  {
    id: 'fairy-wings',
    author: 'rosa',
    meta: 'Costumes · Berkeley · 2h',
    blurb: 'Hand-painted fairy wings with a mandala border and gems. Commissions open for November.',
    image: photos.fairyWings,
    // Kept out of Discover: these are the demo's wings (see photos.fairyWings).
    demoOnly: true,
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
    blurb: 'Took this lace-front from flat to soft teal waves with a steamer and big rollers. Heat-safe fiber, hand-tied part.',
    image: photos.wigWaves,
    imageLabel: 'Teal wig waves',
    title: 'Teal wig waves',
    // Figma D1 v3 caption; the detail shows the caption until its D2 screen is built.
    description: 'Took this lace-front from flat to soft teal waves with a steamer and big rollers. Heat-safe fiber, hand-tied part.',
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
    blurb: 'A meadow fairy dress made to twirl: a tiered blush-pink muslin maxi, iridescent wings with a heart at the center, and a ribbon headband of silk flowers.',
    // The old flower/butterfly photo is in Figma's Do not use frame.
    image: lib.fairyMeadow.image,
    credit: lib.fairyMeadow.credit,
    imageLabel: 'Meadow fairy dress',
    title: 'Meadow fairy dress',
    // Figma D1 v3 caption; the detail shows the caption until its D2 screen is built.
    description: 'A meadow fairy dress made to twirl: a tiered blush-pink muslin maxi, iridescent wings with a heart at the center, and a ribbon headband of silk flowers.',
    materials: [],
    steps: [],
    tools: [],
    time: '',
    comments: 6,
    themes: ['Halloween', 'Fantasy'],
    crafts: ['Sewing', 'Foam'],
    level: 'Intermediate',
  },

  {
    id: 'fox-mask',
    author: 'sam',
    meta: 'Props · Oakland · 8h',
    blurb: 'Wolf mask: faux fur over a heat-formed EVA base, with a hinged jaw so you can talk while you wear it.',
    image: photos.wolfMask,
    imageLabel: 'Wolf mask',
    title: 'Wolf mask',
    // Figma D1 v3 caption; the detail shows the caption until its D2 screen is built.
    description: 'Wolf mask: faux fur over a heat-formed EVA base, with a hinged jaw so you can talk while you wear it.',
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
    blurb: 'A bumblebee costume that slips on in seconds. Tested on one very patient cat.',
    image: photos.bumblebeeCat,
    imageLabel: 'Bumblebee costume',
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
    blurb: 'Huge white feathered wings on a backpack harness, finished and ready to ship. Also open for commissions.',
    image: photos.featheredWings,
    imageLabel: 'Feathered wings',
    title: 'Feathered wings',
    // Kept out of Discover: Madison's demo photo (see photos.featheredWings).
    demoOnly: true,
    // Figma D1 v3 caption; the detail shows the caption until its D2 screen is built.
    description: 'Huge white feathered wings on a backpack harness, finished and ready to ship. Also open for commissions.',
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
    blurb: 'Petal wings in red and gold, every petal cut and stitched by hand. They fan open when you lift your arms.',
    image: photos.petalWings,
    imageLabel: 'Petal wings',
    title: 'Petal wings',
    // Figma D1 v3 caption; the detail shows the caption until its D2 screen is built.
    description: 'Petal wings in red and gold, every petal cut and stitched by hand. They fan open when you lift your arms.',
    materials: [],
    steps: [],
    tools: [],
    time: '',
    comments: 9,
    themes: ['Halloween', 'Fantasy'],
    crafts: ['Sewing', 'Leather'],
    level: 'Intermediate',
  },

];

// The photo library (Best photos for app): the owl mask sits second in Discover, the rest follow.
posts.splice(1, 0, owlPost);
posts.push(...morePosts);

export const postById = (id: string) => posts.find((p) => p.id === id) ?? posts.find((p) => !p.demoOnly)!;
export const postDetail = (p: Post) => (p.author === 'rosa' ? ROSA_DETAIL : `${people[p.author].about} · 4.8 ★`);

/** "New near you" strip on Discover. */
export const nearYou = [
  { id: 'foam-offcuts', tag: 'Swap', title: 'EVA foam offcuts, 10mm', meta: 'Dev Patel · 2 mi · wants paint', fact: 'Pickup this week', label: 'Materials' },
  { id: 'lined-cape-tutorial', tag: 'Tutorial', title: 'Sew a simple lined cape', meta: 'Dani Sato · 6 steps · beginner', label: 'Tutorial' },
];

/* --------------------------------------------------------------- Filters */

export const THEMES = ['Halloween', 'Fantasy', 'Sci-fi', 'Horror', 'Renaissance', 'Anime', 'Superheroes', 'Steampunk', 'Historical', 'Haunted house'];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
/** The Craft filter in Search (Figma D3fb). */
export const CRAFTS = ['Sewing', 'Foam armor', 'Props', 'Wigs', 'Makeup and SFX', '3D printing', 'Knitting and crochet', 'Papier-mâché', 'Clay sculpture', 'Leatherwork'];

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
  /** The photo, where Figma has one; otherwise `label` says what belongs there. */
  image?: ImageSourcePropType;
  /** Shown as a big photo card in the Market list (Figma M1). */
  feature?: boolean;
  section: 'collections' | 'swaps';
  /** Where it sits in the shop: a SHOP_CATEGORIES name, one of its types, and a CONDITIONS value. Search filters by these. */
  category: string;
  type: string;
  condition: string;
  /** Listing page details (M2, M3). */
  facts?: { label: string; value: string }[];
  wants?: string[];
  about?: string;
  sellerDetail?: string;
  swapNote?: string;
  /** Photo credit, shown under the photo (required for CC BY / BY-SA photos). */
  credit?: string;
};

export const listings: Listing[] = [
  {
    id: 'velvet',
    category: 'Materials & supplies',
    type: 'Fabric',
    condition: 'New',
    kind: 'For sale',
    title: '1960s velvet, 3 yd, emerald',
    short: '1960s velvet, 3 yd',
    seller: 'dani',
    meta: 'Dani Sato',
    fact: 'Ships in 1–2 days · or pickup',
    price: 45,
    label: 'Fabric',
    image: photos.velvet,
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
    category: 'Costume pieces',
    type: 'Armor parts',
    condition: 'Used',
    kind: 'For sale',
    title: 'Blue-and-black vigilante armor, foam',
    short: 'Vigilante armor, foam',
    seller: 'dev',
    meta: 'Dev Patel · Oakland · worn once, like new',
    fact: 'Ships in 2–3 days · or pickup',
    price: 180,
    label: 'Armor',
    // No photo: the vigilante armor photos are Madison's demo (see photos.vigilanteArmor).
    section: 'collections',
  },
  {
    id: 'feathered-wings',
    category: 'Costume pieces',
    type: 'Wings',
    condition: 'Used',
    kind: 'For sale',
    title: 'White feathered wings, finished',
    short: 'White feathered wings',
    seller: 'ana',
    meta: 'Ana Lopez · Alameda · worn once',
    fact: 'Ships in 2–3 days',
    price: 180,
    label: 'Wings',
    // No photo: the one we had is Madison's demo photo (see photos.featheredWings).
    section: 'collections',
  },
  {
    id: 'foam-offcuts',
    category: 'Materials & supplies',
    type: 'Offcuts and scraps',
    condition: 'Offcuts',
    kind: 'Swap',
    title: 'EVA foam offcuts, 10mm',
    short: 'EVA foam offcuts, 10mm',
    seller: 'dev',
    meta: 'Dev Patel · 2 mi · wants acrylic paint',
    fact: 'Pickup this week',
    label: 'Materials',
    image: photos.foamOffcuts,
    section: 'swaps',
    wants: ['Acrylic paint', 'Contact cement', 'Worbla scraps'],
    facts: [
      { label: 'Amount', value: 'About 2 sq ft, mixed pieces' },
      { label: 'Handover', value: 'Pickup · 2 mi away' },
    ],
    sellerDetail: 'Props · Oakland · 4.8 ★ (12)',
  },
  {
    id: 'sewing-box',
    category: 'Materials & supplies',
    type: 'Sewing notions',
    condition: 'Used',
    kind: 'Free',
    title: 'Vintage sewing box, full of notions',
    short: 'Vintage sewing box',
    seller: 'dani',
    meta: 'Dani Sato · SF · free to a good home',
    fact: 'Pickup this week',
    label: 'Sewing box',
    image: lib.sewingBox.image,
    credit: lib.sewingBox.credit,
    section: 'swaps',
    facts: [
      { label: 'Inside', value: 'Ribbons, lace, zippers, spools and buckles' },
      { label: 'Handover', value: 'Pickup in SF' },
    ],
    about: 'An old tin sewing box, still packed with trims and notions. Free to someone who will use it.',
    sellerDetail: 'Wigs and sewing · SF · 4.9 ★ (38)',
  },
  {
    id: 'paint-jars',
    category: 'Materials & supplies',
    type: 'Paint and glue',
    condition: 'Used',
    kind: 'Free',
    title: 'Paint jars and brushes, studio lot',
    short: 'Paint jars and brushes',
    seller: 'dev',
    meta: 'Dev Patel · Oakland · free, clearing the studio',
    fact: 'Pickup this week',
    label: 'Paint',
    image: lib.paintJars.image,
    credit: lib.paintJars.credit,
    section: 'swaps',
    facts: [
      { label: 'Inside', value: 'Glass jars of pigment and a cup of brushes' },
      { label: 'Handover', value: 'Pickup in Oakland' },
    ],
    about: 'Clearing out the paint shelf. Good for props, armor weathering and base coats. Free to someone who will use it.',
    sellerDetail: 'Props · Oakland · 4.8 ★ (12)',
  },
  {
    id: 'led-lights',
    category: 'Materials & supplies',
    type: 'LEDs and electronics',
    condition: 'Used',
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
    category: 'Materials & supplies',
    type: 'Clay and resin',
    condition: 'New',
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

listings.push(...moreListings);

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

/**
 * Market listings matching a search (D4, Buy or swap): words in the title or category, and any
 * chosen categories, item types and conditions. Empty filters match everything.
 */
export function findListings({ q = '', categories = [], types = [], conditions = [] }: { q?: string; categories?: string[]; types?: string[]; conditions?: string[] }) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return listings.filter(
    (l) =>
      (!categories.length || categories.includes(l.category)) &&
      (!types.length || types.includes(l.type)) &&
      (!conditions.length || conditions.includes(l.condition)) &&
      words.every((w) => `${l.title} ${l.category} ${l.type} ${l.label}`.toLowerCase().includes(w)),
  );
}

/**
 * What people sell or swap in their shops: the categories a seller picks on List an item (P3),
 * and the kinds of things inside each. Search (D3) filters Buy or swap by the same lists.
 */
export const SHOP_CATEGORIES: { name: string; types: string[] }[] = [
  {
    name: 'Materials & supplies',
    types: ['Fabric', 'Foam and thermoplastics', 'Paint and glue', 'Clay and resin', 'Trims and embellishments', 'Sewing notions', 'LEDs and electronics', 'Offcuts and scraps'],
  },
  {
    name: 'Tools & equipment',
    types: ['Sewing machines', 'Heat guns', 'Glue guns', 'Cutting tools', 'Rotary tools', 'Dress forms', '3D printers'],
  },
  {
    name: 'Costume pieces',
    types: ['Armor parts', 'Wings', 'Masks and helmets', 'Horns and ears', 'Tails', 'Gloves and hands', 'Bodysuits', 'Capes and cloaks'],
  },
  {
    name: 'Apparel & accessories',
    types: ['Shoes and boots', 'Belts and harnesses', 'Jewelry', 'Hats and headpieces', 'Bags and pouches', 'Base layers'],
  },
  { name: 'Finished costume', types: ['Adult', 'Kids', 'Pet', 'Group sets'] },
  { name: 'Props', types: ['Convention-safe weapons', 'Staffs and wands', 'Shields', 'Replica props', 'Light-up props'] },
  { name: 'Wigs', types: ['Wigs', 'Lace fronts', 'Wefts and extensions', 'Wig heads and caps', 'Styling products'] },
  { name: 'Patterns', types: ['Sewing patterns', 'Armor and foam templates', 'Printable PDFs', '3D print files'] },
];

/** How used an item is, for Buy or swap. */
export const CONDITIONS = ['New', 'Used', 'Offcuts'];
