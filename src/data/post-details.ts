/**
 * The making of each Discover post: its pieces, how long it took, what it's made of, who it was
 * made for or with, and whether it's for sale (as a set or piece by piece). Placeholder content for
 * the prototype, written to match each post's photo and caption.
 */
import type { ImageSourcePropType } from 'react-native';

import type { PersonId } from './hallola';

export type PostPiece = {
  name: string;
  /** Who made this piece, when it isn't the person who posted. */
  by?: PersonId;
  time?: string;
  materials: string[];
  tools?: string[];
  /** Its own price, when the pieces are sold separately. */
  price?: number;
  /** A photo of just this piece, shown beside it. */
  image?: ImageSourcePropType;
  /** How it was made, step by step, shown when the piece is opened. */
  how?: string[];
};

export type PostDetails = {
  /** Who it was made for: a client (a commission), the maker's own collection, or their family. */
  madeFor: 'client' | 'collection' | 'family';
  /** Who exactly, in a few words: "a bride in Oakland", "her twins". */
  forWho?: string;
  /** Other makers who worked on it. */
  with?: PersonId[];
  /** Total time, all pieces together. */
  time: string;
  pieces: PostPiece[];
  /** For sale as one set at one price, or piece by piece (prices on the pieces). */
  sale?: { as: 'set'; price: number } | { as: 'pieces' };
  /** Its Market listing, when there is one. */
  listing?: string;
};

const piece = (name: string, time: string, materials: string[], tools?: string[], more?: Partial<PostPiece>): PostPiece => ({ name, time, materials, tools, ...more });

export const postDetails: Record<string, PostDetails> = {
  'fairy-wings': {
    madeFor: 'client', forWho: 'a family in Oakland', time: 'About 35 hours, over 2 weeks',
    pieces: [
      piece('Wings', '30 hours', ['Printed cotton panels', 'Galvanized wire', 'Fabric paint and shimmer', 'Rhinestones and gems', 'Clear sealant'], ['Pliers and wire cutters', 'Paintbrushes', 'Hot glue gun']),
      piece('Harness', '5 hours', ['Soft elastic straps', 'Felt backing'], ['Sewing machine']),
    ],
  },
  'owl-mask': {
    madeFor: 'collection', time: 'About 14 hours',
    pieces: [
      piece('Mask base', '6 hours', ['Papier-mâché over a clay form', 'Gesso'], ['Clay tools', 'Sandpaper']),
      piece('Feathers', '8 hours', ['Cardstock feathers', 'White and grey acrylics', 'Elastic strap'], ['Craft knife', 'Fine brushes']),
    ],
    sale: { as: 'set', price: 75 },
  },
  'anime-wig': {
    madeFor: 'client', forWho: 'a cosplayer in San Jose', time: 'About 5 hours',
    pieces: [piece('Wig', '5 hours', ['Heat-safe lace-front wig', 'Large foam rollers', 'Light-hold spray'], ['Garment steamer', 'Wig head', 'Wide-tooth comb'])],
  },
  'glowing-mushroom': {
    madeFor: 'family', forWho: 'her niece', time: 'About 12 hours',
    pieces: [
      // A photo of each piece on its own, from Figma (Week 8 Build Clean Up).
      {
        name: 'Wings', time: '4 hours', price: 40,
        materials: ['Iridescent white elastic nylon', 'Elastic straps', 'A heart centerpiece'],
        tools: ['Pliers', 'Hot glue gun'],
        image: require('../../assets/app/meadow-fairy-wings.jpg'),
        how: [
          'Bent wire into four wing shapes, two big and two small.',
          'Stretched the iridescent nylon over each frame and glued it along the back of the wire.',
          'Joined the wings at the center with a fabric heart to hide the seams.',
          'Sewed elastic straps on the back so she can slip them on like a backpack.',
        ],
      },
      {
        name: 'Flower headband', time: '1 hour', price: 18,
        materials: ['Ribbon', 'Silk flowers'], tools: ['Hot glue gun'],
        image: require('../../assets/app/meadow-fairy-headband.jpg'),
        how: [
          'Wrapped a plain headband in ribbon, end to end.',
          'Trimmed the silk flowers off their stems and glued them on, big ones first, then small ones in the gaps.',
          'Left ribbon tails at the back to tie in her hair.',
        ],
      },
      {
        name: 'Tiered maxi dress', time: '7 hours', price: 65,
        materials: ['Lightweight muslin in soft blush pink', 'Layered, flowy bohemian tiers'],
        tools: ['Sewing machine', 'Iron'],
        image: require('../../assets/app/meadow-fairy-dress.jpg'),
        how: [
          'Washed and ironed the muslin first so it wouldn’t shrink later.',
          'Cut a simple bodice and three tiers, each one about half again as wide as the last.',
          'Gathered each tier and sewed it to the one above.',
          'Left the hems raw for a soft, meadow look, and added an elastic waist so it twirls.',
        ],
      },
      {
        name: 'Leather sandals with brass buckles', price: 24, materials: ['Leather straps', 'Brass buckles', 'Cork sole'],
        image: require('../../assets/app/meadow-fairy-sandals.jpg'),
        how: ['Bought, not made: earthy sandals that go with the meadow look. Worn once, for the photos.'],
      },
    ],
    sale: { as: 'pieces' },
  },
  'fox-mask': {
    madeFor: 'collection', with: ['dev'], time: 'About 20 hours',
    pieces: [
      piece('Mask base', '8 hours', ['Heat-formed EVA foam', 'Contact cement'], ['Heat gun', 'Utility knife']),
      piece('Hinged jaw', '4 hours', ['3D-printed hinge', 'Elastic'], ['3D printer', 'Rotary tool'], { by: 'dev' }),
      piece('Fur and paint', '8 hours', ['Faux fur', 'Acrylic paint', 'Mesh for the eyes'], ['Fabric scissors', 'Airbrush']),
    ],
  },
  'bumblebee-cat': {
    madeFor: 'family', forWho: 'her cat', time: 'About 6 hours',
    pieces: [
      piece('Striped vest', '3 hours', ['Black and yellow stretch knit', 'Hook-and-loop closure'], ['Sewing machine', 'Serger']),
      piece('Wings', '2 hours', ['Sheer yellow organza', 'Light wire frame', 'Soft elastic harness'], ['Wire cutters']),
      piece('Antennae headband', '1 hour', ['Soft headband', 'Pom-poms'], ['Hot glue gun']),
    ],
  },
  'dragon-wings': {
    madeFor: 'collection', time: 'About 40 hours',
    pieces: [
      piece('Wings', '34 hours', ['White feathers', 'Foam-board base', 'Aluminum frame'], ['Hot glue gun', 'Hacksaw']),
      piece('Backpack harness', '6 hours', ['Webbing straps', 'Buckles', 'Padding'], ['Sewing machine']),
    ],
    sale: { as: 'set', price: 380 },
  },
  'owl-wings': {
    madeFor: 'collection', time: 'About 28 hours',
    pieces: [
      piece('Petal wings', '24 hours', ['Red and gold satin petals', 'Fusible interfacing', 'Wire spine'], ['Sewing machine', 'Pliers'], { price: 240 }),
      piece('Arm cuffs', '4 hours', ['Stretch velvet', 'Elastic loops'], ['Sewing machine'], { price: 45 }),
    ],
    sale: { as: 'pieces' },
  },
  'knight-armor': {
    madeFor: 'client', forWho: 'a faire performer', time: 'About 120 hours',
    pieces: [
      piece('Helmet', '20 hours', ['10mm EVA foam', 'Contact cement', 'Plasti Dip primer'], ['Heat gun', 'Rotary tool']),
      piece('Chest and back plates', '40 hours', ['10mm EVA foam', 'Leather straps and buckles'], ['Heat gun', 'Utility knife']),
      piece('Arms and legs', '45 hours', ['6mm EVA foam', 'Elastic', 'Rivets'], ['Heat gun', 'Utility knife']),
      piece('Weathering', '15 hours', ['Acrylic metallics', 'Black wash'], ['Airbrush']),
    ],
  },
  'monster-hunter-armor': {
    madeFor: 'collection', with: ['ana'], time: 'About 90 hours',
    pieces: [
      piece('Dragon-scale chest', '45 hours', ['6mm EVA foam scales', 'Contact cement', 'Acrylics'], ['Heat gun', 'Hole punch']),
      piece('Fur trim and cape', '20 hours', ['Long-pile faux fur', 'Canvas backing'], ['Sewing machine'], { by: 'ana' }),
      piece('Gauntlets and boots', '25 hours', ['10mm EVA foam', 'Leather straps'], ['Heat gun', 'Utility knife']),
    ],
  },
  'alien-armor': {
    madeFor: 'client', forWho: 'a con-goer in Sacramento', time: 'About 70 hours',
    pieces: [
      piece('Body armor', '50 hours', ['EVA foam over a mesh base', 'Gloss black finish'], ['Heat gun', 'Airbrush']),
      piece('Resin details', '20 hours', ['Casting resin', 'Silicone molds'], ['Pressure pot', 'Rotary tool']),
    ],
  },
  'led-helmet': {
    madeFor: 'collection', time: 'About 30 hours',
    pieces: [
      piece('Helmet shell', '22 hours', ['PLA 3D print', 'Filler primer', 'Automotive paint'], ['3D printer', 'Sanding block']),
      piece('Light-up visor', '8 hours', ['Smoked acrylic visor', 'LED strip', 'Rechargeable battery pack'], ['Soldering iron']),
    ],
    sale: { as: 'set', price: 160 }, listing: 'led-helmet',
  },
  'sword-trees': {
    madeFor: 'collection', time: 'About 10 hours',
    pieces: [
      piece('Blade', '6 hours', ['Foam core', 'Fiberglass rod', 'Silver paint'], ['Utility knife', 'Sanding block']),
      piece('Grip and guard', '4 hours', ['Leather strip', 'EVA foam guard'], ['Hot glue gun']),
    ],
    sale: { as: 'set', price: 85 }, listing: 'longsword',
  },
  'pink-wig': {
    madeFor: 'client', forWho: 'a cosplayer in Oakland', time: 'About 7 hours',
    pieces: [
      piece('Base wig', '3 hours', ['Heat-safe pink wig'], ['Thinning shears', 'Wig head']),
      piece('Twin tails on clips', '4 hours', ['Two clip-on ponytails', 'Light gel'], ['Flat iron', 'Hair dryer']),
    ],
  },
  'blue-wig': {
    madeFor: 'collection', time: 'About 3 hours',
    pieces: [piece('Bob wig', '3 hours', ['Icy blue heat-safe wig'], ['Thinning shears', 'Razor comb'])],
    sale: { as: 'set', price: 55 },
  },
  'rainbow-wig': {
    madeFor: 'collection', with: ['june'], time: 'About 26 hours',
    pieces: [
      piece('Rainbow wig', '16 hours', ['Wefts in 6 colors', 'Wig cap'], ['Ventilating needle', 'Wig head'], { price: 150 }),
      piece('Patchwork coat', '10 hours', ['Cotton scraps', 'Quilting batting'], ['Sewing machine'], { by: 'june', price: 110 }),
    ],
    sale: { as: 'pieces' },
  },
  'colorful-wig': {
    madeFor: 'collection', time: 'About 6 hours',
    pieces: [piece('Wig', '6 hours', ['Three heat-safe wigs, blended', 'Wig glue'], ['Curling iron', 'Wig head'])],
    sale: { as: 'set', price: 70 },
  },
  'rainbow-street': {
    madeFor: 'client', forWho: 'a client who wears it every day', time: 'About 5 hours',
    pieces: [piece('Lace-front wig', '5 hours', ['Rainbow lace-front wig', 'Fiber spray'], ['Flat iron', 'Thinning shears'])],
  },
  'street-cosplay': {
    madeFor: 'collection', time: 'About 18 hours',
    pieces: [
      piece('Blazer and skirt', '14 hours', ['Poly-wool suiting', 'Commercial pattern', 'Buttons'], ['Sewing machine', 'Iron']),
      piece('Wig', '4 hours', ['Heat-safe wig'], ['Thinning shears']),
    ],
  },
  'group-cosplay': {
    madeFor: 'collection', forWho: 'a group of five friends', with: ['dani'], time: 'About 50 hours',
    pieces: [
      piece('Ears and tails, five sets', '20 hours', ['Faux fur', 'Wire', 'Headbands', 'Belt clips'], ['Sewing machine', 'Pliers']),
      piece('Wigs', '15 hours', ['Five heat-safe wigs'], ['Flat iron', 'Thinning shears'], { by: 'dani' }),
      piece('Outfits', '15 hours', ['Cotton twill', 'Ribbon trim'], ['Sewing machine']),
    ],
  },
  'group-in-costume': {
    madeFor: 'collection', with: ['sam'], time: 'About 60 hours',
    pieces: [
      piece('Suits', '30 hours', ['Stretch knit', 'Spandex'], ['Sewing machine', 'Serger']),
      piece('Armor pieces', '30 hours', ['EVA foam', 'Plasti Dip'], ['Heat gun'], { by: 'sam' }),
    ],
  },
  'silver-bodysuit': {
    madeFor: 'collection', time: 'About 24 hours',
    pieces: [
      piece('Bodysuit', '10 hours', ['Silver four-way stretch', 'Invisible zipper'], ['Sewing machine', 'Serger']),
      piece('Foam panels', '14 hours', ['2mm and 6mm EVA foam', 'Contact cement', 'Silver paint'], ['Heat gun']),
    ],
    sale: { as: 'set', price: 180 },
  },
  'winged-cyborg': {
    madeFor: 'collection', with: ['dev'], time: 'About 110 hours',
    pieces: [
      piece('Armor', '60 hours', ['EVA foam', '3D-printed details'], ['Heat gun', '3D printer']),
      piece('Folding wings', '50 hours', ['Aluminum frame', 'Hinges', 'Foam feathers'], ['Hacksaw', 'Drill'], { by: 'dev' }),
    ],
  },
  'skeleton-couple': {
    madeFor: 'family', forWho: 'him and his partner', time: 'About 9 hours',
    pieces: [
      piece('Painted suits', '6 hours', ['Black cotton suits', 'White fabric paint'], ['Stencils', 'Brushes']),
      piece('Face paint', '3 hours', ['Water-activated face paint', 'Setting spray'], ['Makeup brushes']),
    ],
  },
  'glow-wings': {
    madeFor: 'client', forWho: 'a night parade', time: 'About 45 hours',
    pieces: [
      piece('Wings', '35 hours', ['Sheer organza', 'Fiber-optic strands', 'Wire frame'], ['Pliers', 'Hot glue gun']),
      piece('Harness and battery', '10 hours', ['Webbing harness', 'Battery pack', 'LED driver'], ['Soldering iron', 'Sewing machine']),
    ],
  },
  'two-kids-wings': {
    madeFor: 'family', forWho: 'her niece and nephew', time: 'About 10 hours',
    pieces: [
      piece('Wings, two pairs', '8 hours', ['Organza', 'Flexible wire'], ['Pliers', 'Sewing machine']),
      piece('Elastic harnesses', '2 hours', ['Soft elastic'], ['Sewing machine']),
    ],
  },
  'monkey-costume': {
    madeFor: 'client', forWho: 'a baby’s first Halloween', time: 'About 8 hours',
    pieces: [
      piece('Suit', '6 hours', ['Brown fleece', 'Tan minky for the belly', 'Back zipper'], ['Sewing machine']),
      piece('Hood with ears', '2 hours', ['Fleece', 'Light stuffing'], ['Sewing machine']),
    ],
  },
  'vampire-dog': {
    madeFor: 'collection', time: 'About 4 hours',
    pieces: [piece('Cape', '4 hours', ['Black and red satin', 'Interfacing for the collar', 'Hook-and-loop'], ['Sewing machine'])],
    sale: { as: 'set', price: 28 }, listing: 'vampire-cape-dog',
  },
  'frenchie': {
    madeFor: 'client', forWho: 'a Frenchie named Biscuit', time: 'About 3 hours',
    pieces: [piece('Body', '3 hours', ['Stretch knit', 'Hook-and-loop under the chest'], ['Sewing machine'])],
  },
  'panda-mask': {
    madeFor: 'collection', time: 'About 22 hours',
    pieces: [piece('Panda head', '22 hours', ['EVA foam base', 'Long-pile faux fur', 'Mesh for the eyes'], ['Heat gun', 'Fabric scissors', 'Sewing machine'])],
    sale: { as: 'set', price: 210 },
  },
  'gold-mask-feathers': {
    madeFor: 'client', forWho: 'a masquerade ball', time: 'About 12 hours',
    pieces: [
      piece('Mask', '8 hours', ['Leather base', 'Gold leaf', 'Sealant'], ['Leather tools', 'Brushes']),
      piece('Feather crest', '4 hours', ['Red feathers', 'Wire'], ['Hot glue gun']),
    ],
  },
  'gold-mask': {
    madeFor: 'collection', time: 'About 8 hours',
    pieces: [piece('Half mask', '8 hours', ['Layered paper', 'Gold leaf', 'Silk ribbon'], ['Brushes', 'Craft knife'])],
    sale: { as: 'set', price: 48 },
  },
  'archangel-wings': {
    madeFor: 'collection', with: ['sam'], time: 'About 80 hours',
    pieces: [
      piece('Folding frame', '20 hours', ['Aluminum tubing', 'Hinges'], ['Hacksaw', 'Drill'], { by: 'sam' }),
      piece('Feathers', '55 hours', ['Foam feathers', 'White and gold paint'], ['Heat gun', 'Airbrush']),
      piece('Harness', '5 hours', ['Webbing', 'Buckles'], ['Sewing machine']),
    ],
  },
  'elf-headpiece': {
    madeFor: 'collection', time: 'About 10 hours',
    pieces: [
      piece('Elf ears', '6 hours', ['Polymer clay', 'Skin-safe paint'], ['Clay tools', 'Oven']),
      piece('Beaded headpiece', '4 hours', ['Wire', 'Glass beads'], ['Pliers']),
    ],
    sale: { as: 'set', price: 45 }, listing: 'elf-ears',
  },
  'elf-sunlight': {
    madeFor: 'collection', time: 'About 30 hours',
    pieces: [
      piece('Layered tunic', '20 hours', ['Hand-dyed linen', 'Leaf trim'], ['Sewing machine', 'Dye pot'], { price: 140 }),
      piece('Silicone ears', '10 hours', ['Platinum silicone', 'Spirit gum'], ['Molds', 'Brushes'], { price: 60 }),
    ],
    sale: { as: 'pieces' },
  },
  'angel-wings-kid': {
    madeFor: 'family', forWho: 'her daughter', time: 'About 9 hours',
    pieces: [piece('Wings', '9 hours', ['Real feathers', 'Felt base', 'Soft harness'], ['Hot glue gun', 'Sewing machine'])],
  },
  'textile-mask': {
    madeFor: 'collection', time: 'About 15 hours',
    pieces: [piece('Mask', '15 hours', ['Fabric scraps', 'Buckram stiffener', 'Embroidery thread'], ['Needles', 'Fabric scissors'])],
    sale: { as: 'set', price: 65 },
  },
  'lolita-dress': {
    madeFor: 'collection', time: 'About 40 hours',
    pieces: [
      piece('Dress', '32 hours', ['Cream cotton', 'Lace, three tiers'], ['Sewing machine', 'Ruffler foot']),
      piece('Petticoat', '8 hours', ['Organza', 'Elastic waist'], ['Sewing machine']),
    ],
    sale: { as: 'set', price: 95 }, listing: 'lolita-dress',
  },
  'corset-gown': {
    madeFor: 'client', forWho: 'a bride in Sacramento', time: 'About 60 hours',
    pieces: [
      piece('Boned bodice', '30 hours', ['Silk taffeta', 'Spiral steel boning', 'Coutil lining', 'Lacing cord'], ['Sewing machine', 'Grommet press']),
      piece('Skirt', '30 hours', ['Silk taffeta, 8 yd'], ['Sewing machine', 'Dress form']),
    ],
  },
  'red-victorian': {
    madeFor: 'collection', time: 'About 55 hours',
    pieces: [
      piece('Day dress', '40 hours', ['Red cotton sateen', 'Lining', 'Hooks and eyes'], ['Sewing machine', 'Dress form'], { price: 180 }),
      piece('Bustle', '10 hours', ['Cotton', 'Steel hoops'], ['Sewing machine'], { price: 60 }),
      piece('Parasol', '5 hours', ['Matching sateen', 'Parasol frame'], ['Needles'], { price: 35 }),
    ],
    sale: { as: 'pieces' },
  },
  'period-dress': {
    madeFor: 'collection', time: 'About 25 hours',
    pieces: [piece('Dress', '25 hours', ['Linen', 'Linen thread'], ['Hand needles', 'Iron'])],
  },
  'medieval': {
    madeFor: 'family', forWho: 'her and her husband', time: 'About 45 hours',
    pieces: [
      piece('Wool cloak', '15 hours', ['Wool', 'Bronze clasp'], ['Sewing machine']),
      piece('Linen underlayers', '20 hours', ['Linen'], ['Sewing machine', 'Hand needles']),
      piece('Tablet-woven belt', '10 hours', ['Wool yarn', 'Weaving tablets'], ['Loom']),
    ],
  },
  'military-uniform': {
    madeFor: 'client', forWho: 'a theater company', time: 'About 50 hours',
    pieces: [
      piece('Jacket and trousers', '38 hours', ['Wool suiting', 'Gold braid', 'Brass buttons'], ['Sewing machine', 'Tailor’s ham']),
      piece('Tall hat', '12 hours', ['Buckram base', 'Felt', 'Plume'], ['Steamer', 'Hat block']),
    ],
    sale: { as: 'set', price: 140 }, listing: 'military-uniform',
  },
  'hatter-clocks': {
    madeFor: 'collection', time: 'About 30 hours',
    pieces: [
      piece('Coat', '20 hours', ['Brocade', 'Lining'], ['Sewing machine']),
      piece('Clock details', '10 hours', ['Clock faces', 'Gears', 'Watch chains'], ['Pliers', 'E6000 glue']),
    ],
  },
  'hatter-makeup': {
    madeFor: 'collection', time: 'About 14 hours',
    pieces: [
      piece('Crushed-velvet coat', '10 hours', ['Crushed velvet', 'Big bow tie'], ['Sewing machine']),
      piece('Makeup', '4 hours', ['Cream paints', 'Setting powder'], ['Makeup brushes']),
    ],
  },
  'little-witch': {
    madeFor: 'family', forWho: 'his daughter', time: 'About 6 hours',
    pieces: [
      piece('Felt hat', '2 hours', ['Stiff felt', 'Elastic chin strap'], ['Hot glue gun']),
      piece('Cape', '4 hours', ['Black satin', 'Ribbon tie'], ['Sewing machine']),
    ],
  },
  'baby-pumpkin': {
    madeFor: 'family', forWho: 'his son', time: 'About 5 hours',
    pieces: [piece('Pumpkin suit', '5 hours', ['Orange fleece', 'Light stuffing', 'Green felt stem'], ['Sewing machine'])],
  },
  'pumpkin-hat-babies': {
    madeFor: 'family', forWho: 'his twins', time: 'About 8 hours',
    pieces: [piece('Two knit hats', '8 hours', ['Orange and green yarn'], ['Knitting needles'])],
  },
  'bat-wings': {
    madeFor: 'family', forWho: 'his son', time: 'About 3 hours',
    pieces: [piece('Wings', '3 hours', ['Black felt', 'Elastic wrist loops'], ['Sewing machine'])],
  },
  'skeleton-tutu': {
    madeFor: 'family', forWho: 'his daughter, who picked the colors', time: 'About 4 hours',
    pieces: [
      piece('Skeleton top', '1 hour', ['Black top', 'White fabric paint'], ['Stencil']),
      piece('Rainbow tutu', '3 hours', ['Tulle in 6 colors', 'Elastic waistband'], ['Scissors']),
    ],
  },
  'astronaut-hero': {
    madeFor: 'family', forWho: 'his two sons', time: 'About 16 hours',
    pieces: [
      piece('Astronaut suit', '9 hours', ['White twill', 'Patches', 'Foam helmet'], ['Sewing machine', 'Heat gun']),
      piece('Superhero suit and cape', '7 hours', ['Stretch knit', 'Satin cape'], ['Sewing machine']),
    ],
  },
  'cardboard-tank': {
    madeFor: 'family', forWho: 'his son', time: 'About 6 hours',
    pieces: [piece('Tank', '6 hours', ['Two cardboard boxes', 'Packing tape', 'Acrylic paint', 'Shoulder straps'], ['Box cutter', 'Brushes'])],
  },
  'pixie-dog': {
    madeFor: 'collection', time: 'About 3 hours',
    pieces: [piece('Pixie dress', '3 hours', ['Tulle skirt', 'Tiny organza wings', 'Soft collar'], ['Sewing machine'])],
    sale: { as: 'set', price: 18 }, listing: 'pixie-dog',
  },
  'dog-parade': {
    madeFor: 'collection', forWho: 'their neighborhood workshop', with: ['rosa'], time: 'One afternoon, six costumes',
    pieces: [piece('Six dog costumes', '5 hours', ['Felt', 'Tulle', 'Hook-and-loop'], ['Sewing machines', 'Hot glue guns'])],
  },
  'big-wings': {
    madeFor: 'collection', time: 'About 40 hours',
    pieces: [piece('Wings', '40 hours', ['White feathers', 'Foam-board base', 'Harness straps'], ['Hot glue gun', 'Craft knife'])],
  },
  'styled-wig': {
    madeFor: 'client', forWho: 'a con-goer', time: 'About 8 hours',
    pieces: [piece('Spiked wig', '8 hours', ['Heat-safe wig', 'Fabric glue', 'Freeze spray'], ['Flat iron', 'Hair dryer'])],
  },
  'cat-lion': {
    madeFor: 'family', forWho: 'his cat', time: 'About 2 hours',
    pieces: [piece('Mane', '2 hours', ['Fleece', 'Hook-and-loop collar'], ['Sewing machine'])],
  },
  'ruffled-dress': {
    madeFor: 'collection', time: 'About 35 hours',
    pieces: [piece('Tiered dress', '35 hours', ['Cotton voile', 'Gathering thread'], ['Sewing machine', 'Ruffler foot'])],
    sale: { as: 'set', price: 120 },
  },
  'hatter-oval': {
    madeFor: 'client', forWho: 'the Steampunk Society calendar', time: 'About 28 hours',
    pieces: [
      piece('Coat', '20 hours', ['Wool blend', 'Brass buttons'], ['Sewing machine']),
      piece('Top hat', '8 hours', ['Buckram', 'Felt', 'Ribbon band'], ['Steamer', 'Hat block']),
    ],
  },
};

export const detailsFor = (id: string): PostDetails | undefined => postDetails[id];
