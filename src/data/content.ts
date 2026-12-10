/**
 * Example content built on the photo library (src/data/library.ts): finished work for Discover and
 * Search, Market listings of costumes, materials and tools, and each maker's projects and tools.
 * Captions are written for the prototype; the people are invented makers.
 */
import { lib, type LibraryKey } from './library';
import type { Listing, PersonId, Post } from './hallola';

type PostIn = Omit<Post, 'image' | 'imageLabel' | 'title' | 'description' | 'materials' | 'steps' | 'tools' | 'time' | 'credit'> &
  Partial<Pick<Post, 'description' | 'materials' | 'steps' | 'tools' | 'time'>> & { photo: LibraryKey; title: string };

const post = ({ photo, title, ...p }: PostIn): Post => ({
  image: lib[photo].image,
  credit: lib[photo].credit,
  imageLabel: title,
  title,
  description: p.blurb,
  materials: [],
  steps: [],
  tools: [],
  time: '',
  ...p,
});

/** The owl mask sits second in Discover (Figma D1). */
export const owlPost = post({
  id: 'owl-mask',
  photo: 'owlMask',
  author: 'rosa',
  meta: 'Masks · Berkeley · 3h',
  title: 'Snowy owl mask',
  blurb: 'Snowy owl mask, every feather cut and painted by hand. Light enough to wear all night.',
  comments: 11,
  themes: ['Halloween', 'Fantasy'],
  crafts: ['Papier-mâché'],
  level: 'Intermediate',
});

export const morePosts: Post[] = [
  post({ id: 'knight-armor', photo: 'knightArmor', author: 'sam', meta: 'Foam armor · Oakland · 6h', title: 'Knight armor, full set', blurb: 'Full knight set in 10mm EVA: 42 pieces, heat-formed, primed and weathered to look like old steel.', comments: 23, themes: ['Fantasy', 'Renaissance'], crafts: ['Foam armor'], level: 'Advanced',
    materials: ['10mm and 6mm EVA foam', 'Contact cement', 'Plasti Dip primer', 'Acrylic metallics', 'Leather straps and buckles'], tools: ['Heat gun', 'Utility knife', 'Rotary tool', 'Airbrush'], time: 'About 120 hours' }),
  post({ id: 'monster-hunter-armor', photo: 'fullArmorBuild', author: 'sam', meta: 'Foam armor · Oakland · 2d', title: 'Creature-hunter armor', blurb: 'Big fur-trimmed armor with a dragon-scale chest. Every scale is a separate foam piece.', comments: 31, themes: ['Fantasy', 'Anime'], crafts: ['Foam armor', 'Sewing'], level: 'Advanced' }),
  post({ id: 'alien-armor', photo: 'alienArmor', author: 'sam', meta: 'Props · Oakland · 4d', title: 'Alien armor', blurb: 'Bio-mech alien armor: foam over a mesh base, with resin details and a glossy black finish.', comments: 15, themes: ['Sci-fi', 'Horror'], crafts: ['Foam armor', 'Clay sculpture'], level: 'Advanced' }),
  post({ id: 'led-helmet', photo: 'ledHelmet', author: 'dev', meta: 'Props · Oakland · 9h', title: 'Light-up visor helmet', blurb: 'Helmet with an LED strip behind a smoked visor, on a rechargeable pack. Runs about four hours.', comments: 12, themes: ['Sci-fi'], crafts: ['3D printing', 'Props'], level: 'Intermediate' }),
  post({ id: 'sword-trees', photo: 'swordTrees', author: 'dev', meta: 'Props · Oakland · 1d', title: 'Convention-safe longsword', blurb: 'Longsword with a foam-core blade and a wrapped leather grip. Light, blunt and con-safe.', comments: 7, themes: ['Fantasy', 'Renaissance'], crafts: ['Props', 'Leatherwork'], level: 'Beginner' }),
  post({ id: 'pink-wig', photo: 'pinkWigCosplay', author: 'dani', meta: 'Wigs · San Francisco · 3h', title: 'Pink twin-tail wig', blurb: 'Pink twin tails on clips, so the base wig stays light. Styled with heat and a little gel.', comments: 19, themes: ['Anime'], crafts: ['Wigs'], level: 'Intermediate' }),
  post({ id: 'blue-wig', photo: 'blueHair', author: 'dani', meta: 'Wigs · San Francisco · 1d', title: 'Icy blue bob', blurb: 'Icy blue bob, cut and thinned by hand with a soft, natural hairline.', comments: 10, themes: ['Anime'], crafts: ['Wigs'], level: 'Beginner' }),
  post({ id: 'rainbow-wig', photo: 'rainbowCoat', author: 'dani', meta: 'Wigs · San Francisco · 2d', title: 'Rainbow wig and coat', blurb: 'Rainbow wig with each color hand-wefted into the cap, styled to match a patchwork coat.', comments: 14, themes: ['Anime'], crafts: ['Wigs', 'Sewing'], level: 'Advanced' }),
  post({ id: 'colorful-wig', photo: 'colorfulHair', author: 'dani', meta: 'Wigs · San Francisco · 3d', title: 'Candy-colored waves', blurb: 'Candy-colored waves: three wigs blended into one, then set in loose curls.', comments: 8, themes: ['Anime'], crafts: ['Wigs'], level: 'Intermediate' }),
  post({ id: 'rainbow-street', photo: 'rainbowStreet', author: 'dani', meta: 'Wigs · San Francisco · 5d', title: 'Street-ready rainbow', blurb: 'A rainbow lace-front made for everyday wear. Holds its shape in wind and fog.', comments: 6, themes: ['Anime'], crafts: ['Wigs'], level: 'Beginner' }),
  post({ id: 'street-cosplay', photo: 'streetCosplay', author: 'alex', meta: 'Cosplay · San Jose · 4h', title: 'School-uniform cosplay', blurb: 'Full anime school-uniform look, sewn from a commercial pattern and changed to fit.', comments: 9, themes: ['Anime'], crafts: ['Sewing', 'Wigs'], level: 'Beginner' }),
  post({ id: 'group-cosplay', photo: 'groupCosplayOutdoors', author: 'alex', meta: 'Cosplay · San Jose · 1d', title: 'Group cosplay day', blurb: 'Our group of five, all handmade. I did the ears and tails for everyone.', comments: 21, themes: ['Anime'], crafts: ['Sewing'], level: 'Intermediate' }),
  post({ id: 'group-in-costume', photo: 'groupInCostume', author: 'alex', meta: 'Cosplay · San Jose · 3d', title: 'Con weekend crew', blurb: 'Con weekend crew. Four costumes, two sewing machines, one very long Thursday night.', comments: 12, themes: ['Superheroes', 'Fantasy'], crafts: ['Sewing', 'Foam armor'], level: 'Intermediate' }),
  post({ id: 'silver-bodysuit', photo: 'silverBodysuit', author: 'alex', meta: 'Cosplay · San Jose · 5d', title: 'Silver sci-fi bodysuit', blurb: 'Silver stretch bodysuit with molded foam panels. Comfortable enough to sit down in.', comments: 11, themes: ['Sci-fi'], crafts: ['Sewing', 'Foam armor'], level: 'Intermediate' }),
  post({ id: 'winged-cyborg', photo: 'wingedCyborg', author: 'alex', meta: 'Cosplay · San Jose · 6d', title: 'Winged cyborg', blurb: 'Cyborg build with folding wings on a backpack frame. The wings tuck in for doorways.', comments: 27, themes: ['Sci-fi'], crafts: ['Foam armor', '3D printing', 'Props'], level: 'Advanced' }),
  post({ id: 'skeleton-couple', photo: 'skeletonCouple', author: 'alex', meta: 'Cosplay · San Jose · 1w', title: 'Skeleton couple', blurb: 'Matching skeleton looks: painted suits, face paint, and a lot of hairspray.', comments: 18, themes: ['Halloween', 'Horror'], crafts: ['Makeup and SFX', 'Sewing'], level: 'Beginner' }),
  post({ id: 'glow-wings', photo: 'glowWings', author: 'rosa', meta: 'Glow and LED · Berkeley · 6h', title: 'Light-up wings', blurb: 'Wings with fiber-optic veins that glow after dark. The battery hides in the harness.', comments: 16, themes: ['Fantasy', 'Halloween'], crafts: ['Sewing', 'Props'], level: 'Advanced' }),
  post({ id: 'two-kids-wings', photo: 'twoKidsWings', author: 'rosa', meta: "Kids' costumes · Berkeley · 1d", title: 'Sibling wings', blurb: 'Two pairs of kid-size wings, made to be run in, sat on and worn all day.', comments: 9, themes: ['Fantasy'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'monkey-costume', photo: 'babyMonkey', author: 'rosa', meta: "Kids' costumes · Berkeley · 2d", title: 'Baby monkey suit', blurb: 'Soft fleece monkey suit with a zip at the back and a hood with round ears.', comments: 13, themes: ['Halloween'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'vampire-dog', photo: 'vampireDog', author: 'rosa', meta: 'Pet costumes · Berkeley · 3d', title: 'Vampire cape for a dog', blurb: 'A satin vampire cape with a stand-up collar, cut to stay clear of the legs.', comments: 20, themes: ['Halloween'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'frenchie', photo: 'frenchie', author: 'rosa', meta: 'Pet costumes · Berkeley · 4d', title: 'Frenchie in costume', blurb: 'A tiny costume for a Frenchie: stretch knit body, velcro under the chest, no fuss.', comments: 15, themes: ['Halloween'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'panda-mask', photo: 'pandaMask', author: 'ana', meta: 'Creatures · Alameda · 7h', title: 'Fluffy panda head', blurb: 'Fluffy panda head on a foam base, with mesh eyes so you can see out.', comments: 22, themes: ['Fantasy'], crafts: ['Sewing', 'Foam armor'], level: 'Intermediate' }),
  post({ id: 'gold-mask-feathers', photo: 'goldMaskFeathers', author: 'ana', meta: 'Masks · Alameda · 1d', title: 'Gold mask with red feathers', blurb: 'Gold masquerade mask with a crest of red feathers, set into a leather base.', comments: 12, themes: ['Fantasy', 'Renaissance'], crafts: ['Leatherwork', 'Papier-mâché'], level: 'Intermediate' }),
  post({ id: 'gold-mask', photo: 'goldMask', author: 'ana', meta: 'Masks · Alameda · 2d', title: 'Gilded half mask', blurb: 'Gilded half mask, layered paper and gold leaf. Ties with silk ribbon.', comments: 7, themes: ['Renaissance'], crafts: ['Papier-mâché'], level: 'Intermediate' }),
  post({ id: 'archangel-wings', photo: 'archangelWings', author: 'ana', meta: 'Wings · Alameda · 3d', title: 'Archangel wings', blurb: 'Archangel wings, almost three meters across, on an aluminum frame that folds in half.', comments: 34, themes: ['Fantasy'], crafts: ['Props', 'Sewing'], level: 'Advanced' }),
  post({ id: 'elf-headpiece', photo: 'elfHeadpiece', author: 'ana', meta: 'Creatures · Alameda · 4d', title: 'Elf ears and headpiece', blurb: 'Sculpted elf ears with a wire-and-bead headpiece. The ears blend in with a little paint.', comments: 10, themes: ['Fantasy'], crafts: ['Clay sculpture', 'Makeup and SFX'], level: 'Intermediate' }),
  post({ id: 'elf-sunlight', photo: 'elfSunlight', author: 'ana', meta: 'Creatures · Alameda · 6d', title: 'Forest elf', blurb: 'Forest elf look: hand-dyed layers, leaf trim and soft silicone ears.', comments: 9, themes: ['Fantasy'], crafts: ['Sewing', 'Makeup and SFX'], level: 'Intermediate' }),
  post({ id: 'elf-ears-fitting', photo: 'elfEarsFitted', author: 'ana', meta: 'Makeup and SFX · Alameda · 2h', title: 'Fitting pointy silicone ears', blurb: 'Fitting a pair of pointy silicone elf ears: spirit gum along the edge, then a little makeup to blend the seam.', comments: 14, themes: ['Fantasy'], crafts: ['Makeup and SFX'], level: 'Intermediate', materials: ['Platinum silicone ears', 'Spirit gum', 'Cream makeup'], tools: ['Fine brush', 'Sponge'], steps: ['Clean the ear and test the fit.', 'Brush spirit gum along the inside edge and press the ear on.', 'Blend the seam with makeup to match your skin.'] }),
  post({ id: 'elf-hat-bulldog', photo: 'elfHatBulldog', author: 'kai', meta: 'Pet costumes · Fremont · 1d', title: 'Holiday elf for a bulldog', blurb: 'Felt elf hat with soft pointy ears for my French bulldog. An elastic chin strap holds it on, no glue.', comments: 31, themes: ['Holiday'], crafts: ['Sewing'], level: 'Beginner', materials: ['Green and tan felt', 'Buffalo-check flannel', 'Elastic cord'], tools: ['Sewing machine'] }),
  post({ id: 'elf-leaf-circlet', photo: 'elfLeafCirclet', author: 'alex', meta: 'Cosplay · San Jose · 3d', title: 'Seaside elf', blurb: 'Seaside elf: soft pointy ears and a silver leaf circlet with a crystal drop.', comments: 18, themes: ['Fantasy'], crafts: ['Makeup and SFX'], level: 'Beginner', materials: ['Silicone ears', 'Wire leaf circlet'] }),
  post({ id: 'elf-tall-grass', photo: 'elfTallGrass', author: 'june', meta: 'Cosplay · Sacramento · 5d', title: 'Elf in the tall grass', blurb: 'Pointed elf ears, a beaded circlet and a long black dress for a golden-hour shoot in the tall grass.', comments: 12, themes: ['Fantasy'], crafts: ['Makeup and SFX', 'Sewing'], level: 'Intermediate', materials: ['Latex-free ears', 'Beaded circlet', 'Black jersey'] }),
  post({ id: 'angel-wings-kid', photo: 'angelWingsKid', author: 'ana', meta: 'Wings · Alameda · 1w', title: 'Kid-size angel wings', blurb: 'Kid-size angel wings with real feathers on a soft harness. Under a pound.', comments: 8, themes: ['Fantasy'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'textile-mask', photo: 'textileMask', author: 'ana', meta: 'Masks · Alameda · 1w', title: 'Textile creature mask', blurb: 'A creature mask stitched from fabric scraps, stiffened from inside so it keeps its shape.', comments: 6, themes: ['Fantasy', 'Horror'], crafts: ['Sewing'], level: 'Intermediate' }),
  post({ id: 'lolita-dress', photo: 'lolitaDress', author: 'june', meta: 'Gowns · Sacramento · 5h', title: 'Cream lolita dress', blurb: 'Cream lolita dress with three tiers of lace and a petticoat for the shape.', comments: 17, themes: ['Anime', 'Historical'], crafts: ['Sewing'], level: 'Advanced' }),
  post({ id: 'corset-gown', photo: 'corsetGown', author: 'june', meta: 'Gowns · Sacramento · 1d', title: 'Corset-back gown', blurb: 'Corset-back ball gown: boned bodice, lacing at the back, about eight yards in the skirt.', comments: 25, themes: ['Historical', 'Renaissance'], crafts: ['Sewing'], level: 'Advanced',
    materials: ['Silk taffeta, 8 yd', 'Spiral steel boning', 'Coutil lining', 'Lacing cord'], tools: ['Sewing machine', 'Grommet press', 'Dress form'], time: 'About 60 hours' }),
  post({ id: 'red-victorian', photo: 'redVictorian', author: 'june', meta: 'Gowns · Sacramento · 2d', title: 'Red Victorian dress', blurb: 'Red Victorian day dress with a bustle and a parasol to match.', comments: 14, themes: ['Historical', 'Steampunk'], crafts: ['Sewing'], level: 'Advanced' }),
  post({ id: 'period-dress', photo: 'periodDress', author: 'june', meta: 'Gowns · Sacramento · 4d', title: 'Period dress', blurb: 'A linen period dress, hand-finished seams, worn for a forest photo walk.', comments: 8, themes: ['Historical'], crafts: ['Sewing'], level: 'Intermediate' }),
  post({ id: 'medieval', photo: 'medieval', author: 'june', meta: 'Gowns · Sacramento · 5d', title: 'Medieval pair', blurb: 'Medieval pair for a faire: wool cloak, linen underlayers and a tablet-woven belt.', comments: 11, themes: ['Renaissance', 'Historical'], crafts: ['Sewing'], level: 'Intermediate' }),
  post({ id: 'military-uniform', photo: 'militaryUniform', author: 'june', meta: 'Tailoring · Sacramento · 1w', title: 'Parade uniform', blurb: 'Parade uniform with braid, brass buttons and a tall felt hat built on a buckram base.', comments: 13, themes: ['Historical'], crafts: ['Sewing'], level: 'Advanced' }),
  post({ id: 'hatter-clocks', photo: 'hatterClocks', author: 'june', meta: 'Steampunk · Sacramento · 1w', title: 'Hatter with clocks', blurb: 'A hatter look covered in clock faces, gears and pocket-watch chains.', comments: 16, themes: ['Steampunk', 'Fantasy'], crafts: ['Sewing', 'Props'], level: 'Intermediate' }),
  post({ id: 'hatter-makeup', photo: 'hatterMakeup', author: 'alex', meta: 'Makeup · San Jose · 1w', title: 'Hatter makeup', blurb: 'Hatter makeup and costume: cream paints, a big bow tie and a crushed-velvet coat.', comments: 9, themes: ['Fantasy'], crafts: ['Makeup and SFX'], level: 'Beginner' }),
  post({ id: 'little-witch', photo: 'littleWitch', author: 'kai', meta: "Kids' costumes · Fremont · 4h", title: 'Little witch', blurb: 'A little witch with a felt hat that stays on, and a cape that ties with a bow.', comments: 12, themes: ['Halloween'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'baby-pumpkin', photo: 'babyPumpkin', author: 'kai', meta: "Kids' costumes · Fremont · 1d", title: 'Baby pumpkin', blurb: 'Baby pumpkin suit in soft orange fleece, lightly stuffed so it stays round.', comments: 15, themes: ['Halloween'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'pumpkin-hat-babies', photo: 'pumpkinHatBabies', author: 'kai', meta: "Kids' costumes · Fremont · 2d", title: 'Knit pumpkin hats', blurb: 'Knit pumpkin hats for twins, with little green stems on top.', comments: 21, themes: ['Halloween'], crafts: ['Knitting and crochet'], level: 'Beginner' }),
  post({ id: 'bat-wings', photo: 'batWings', author: 'kai', meta: "Kids' costumes · Fremont · 3d", title: 'Bat wings', blurb: 'Bat wings in black felt that open when your arms do. Elastic loops at the wrists.', comments: 10, themes: ['Halloween'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'skeleton-tutu', photo: 'skeletonTutu', author: 'kai', meta: "Kids' costumes · Fremont · 4d", title: 'Skeleton with a rainbow tutu', blurb: 'Skeleton print top, rainbow tulle tutu. She picked every color herself.', comments: 18, themes: ['Halloween'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'astronaut-hero', photo: 'astronautHero', author: 'kai', meta: "Kids' costumes · Fremont · 5d", title: 'Astronaut and superhero', blurb: 'An astronaut and a superhero, sewn for brothers who could not agree on a theme.', comments: 14, themes: ['Superheroes', 'Sci-fi'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'cardboard-tank', photo: 'cardboardTank', author: 'kai', meta: 'Homemade · Fremont · 1w', title: 'Cardboard tank', blurb: 'A cardboard tank costume on shoulder straps. Two boxes, a lot of tape, all paint.', comments: 24, themes: ['Halloween'], crafts: ['Props', 'Papier-mâché'], level: 'Beginner' }),
  post({ id: 'pixie-dog', photo: 'pixieDog', author: 'kai', meta: 'Pet costumes · Fremont · 1w', title: 'Pixie dog', blurb: 'A pixie for a small dog: tulle skirt, tiny wings and a soft collar.', comments: 11, themes: ['Halloween', 'Fantasy'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'dog-parade', photo: 'dogParade', author: 'kai', meta: 'Pet costumes · Fremont · 2w', title: 'Dog parade day', blurb: 'Dog parade day. Six costumes from our neighborhood workshop, all made in one afternoon.', comments: 29, themes: ['Halloween'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'big-wings', photo: 'bigWings', author: 'ana', meta: 'Wings · Alameda · 2w', title: 'Big feathered wings', blurb: 'Huge white wings for a con day. Feathers glued in rows on a foam-board base.', comments: 19, themes: ['Fantasy', 'Anime'], crafts: ['Props'], level: 'Advanced' }),
  post({ id: 'styled-wig', photo: 'styledWig', author: 'dani', meta: 'Wigs · San Francisco · 1w', title: 'Spiked anime wig', blurb: 'Gravity-defying spikes, set with heat and a little glue so they last all weekend.', comments: 13, themes: ['Anime'], crafts: ['Wigs'], level: 'Advanced' }),
  post({ id: 'cat-lion', photo: 'catLionMane', author: 'kai', meta: 'Pet costumes · Fremont · 2w', title: 'Lion mane for a cat', blurb: 'A soft lion mane for a very patient cat. Fleece on a velcro collar.', comments: 31, themes: ['Halloween'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'ruffled-dress', photo: 'ruffledDress', author: 'june', meta: 'Gowns · Sacramento · 2w', title: 'Ruffled tiered dress', blurb: 'Tiered ruffles, each one gathered by hand. Lighter than it looks.', comments: 12, themes: ['Historical'], crafts: ['Sewing'], level: 'Intermediate' }),
  post({ id: 'hatter-oval', photo: 'hatterOval', author: 'june', meta: 'Steampunk · Sacramento · 3w', title: 'Hatter portrait', blurb: 'A hatter portrait for the Steampunk Society calendar, coat and hat by me.', comments: 8, themes: ['Steampunk', 'Fantasy'], crafts: ['Sewing'], level: 'Intermediate' }),
  // Heroes and villains, so a For you feed with that style has plenty to show.
  post({ id: 'spider-hoodie', photo: 'spiderHoodie', author: 'alex', meta: 'Cosplay · San Jose · 2h', title: 'Spider-hero hoodie', blurb: 'An everyday spider-hero look: a red hoodie over a printed bodysuit, with a mesh-eyed mask that fits under headphones.', comments: 14, themes: ['Superheroes'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'mercenary-suit', photo: 'mercenarySuit', author: 'sam', meta: 'Props · Oakland · 7h', title: 'Antihero merc suit', blurb: 'Red-and-black antihero suit in stretch vinyl with leather straps, plus two foam blasters painted to look like metal.', comments: 26, themes: ['Superheroes'], crafts: ['Sewing', 'Props', 'Foam armor'], level: 'Advanced' }),
  post({ id: 'hero-band', photo: 'heroBand', author: 'dev', meta: 'Props · Oakland · 1d', title: 'Hero band for a charity gig', blurb: 'A ranger suit with a fiberglass helmet and a caped hero with a cowl, made for a charity gig. Smoked visor, so I can still see the keys.', comments: 11, themes: ['Superheroes'], crafts: ['Props', 'Sewing'], level: 'Intermediate' }),
  post({ id: 'vampire-queen', photo: 'vampireQueen', author: 'dani', meta: 'Wigs · San Francisco · 2d', title: 'Vampire queen', blurb: 'A villain who still looks sweet: long pink twin tails on a heat-safe wig, a black dress and huge lace-trimmed sleeves.', comments: 19, themes: ['Anime'], crafts: ['Wigs', 'Sewing'], level: 'Intermediate' }),
  post({ id: 'turquoise-hero', photo: 'turquoiseHero', author: 'june', meta: 'Original hero · Sacramento · 3d', title: 'A hero of my own', blurb: 'An original superhero: turquoise stretch velvet with gold piping, boot covers and a cape lined in gold lamé.', comments: 9, themes: ['Superheroes'], crafts: ['Sewing'], level: 'Beginner' }),
  post({ id: 'chained-villain', photo: 'chainedVillain', author: 'ana', meta: 'Creatures · Alameda · 4d', title: 'Chained villain', blurb: 'A comic-book villain: spiked crown, long leather coat, chains and a foam axe, shot slow so he looks mid-swing.', comments: 21, themes: ['Superheroes', 'Horror'], crafts: ['Leatherwork', 'Foam armor', 'Props'], level: 'Advanced' }),
  post({ id: 'toy-drive-heroes', photo: 'toyDriveHeroes', author: 'kai', meta: "Kids' costumes · Fremont · 1w", title: 'Heroes for the toy drive', blurb: "Our crew suited up for a holiday toy drive. I sewed the little one's hooded spider suit, and the shield is foam with a chrome finish.", comments: 32, themes: ['Superheroes'], crafts: ['Sewing', 'Foam armor'], level: 'Intermediate' }),
];

type ListingIn = Omit<Listing, 'image' | 'credit' | 'seller' | 'sellerDetail' | 'short'> & { photo: LibraryKey; seller: PersonId; short?: string };
const SELLER: Partial<Record<PersonId, string>> = {
  sam: 'Foam armor · Oakland · 4.3 ★ (22)',
  dev: 'Props · Oakland · 4.8 ★ (12)',
  dani: 'Wigs and sewing · SF · 4.9 ★ (38)',
  ana: 'Wings and creatures · Alameda · 4.7 ★ (18)',
  june: 'Gowns and tailoring · Sacramento · 4.9 ★ (27)',
  kai: "Kids' and pet costumes · Fremont · 4.8 ★ (33)",
  alex: 'Cosplay · San Jose · 4.6 ★ (9)',
  rosa: 'Costumes · Berkeley · 4.9 ★ (31)',
};
const listing = ({ photo, ...l }: ListingIn): Listing => ({ short: l.title, image: lib[photo].image, credit: lib[photo].credit, sellerDetail: SELLER[l.seller], ...l });

export const moreListings: Listing[] = [
  // Costume pieces and finished costumes
  listing({ id: 'masquerade-masks', photo: 'masksFlatLay', category: 'Costume pieces', type: 'Masks and helmets', condition: 'New', kind: 'For sale', title: 'Masquerade masks, set of 6', seller: 'ana', meta: 'Ana Lopez · Alameda · handmade', fact: 'Ships in 2–3 days', price: 60, label: 'Masks', section: 'collections', about: 'Six painted masquerade masks, each one different. Ribbon ties.' }),
  listing({ id: 'led-helmet', photo: 'ledHelmet', category: 'Costume pieces', type: 'Masks and helmets', condition: 'Used', kind: 'For sale', title: 'Light-up visor helmet', seller: 'dev', meta: 'Dev Patel · Oakland · worn twice', fact: 'Ships in 2–3 days · or pickup', price: 160, label: 'Helmet', section: 'collections', feature: true, about: 'LED strip behind a smoked visor, USB-rechargeable. Fits most adult heads.' }),
  listing({ id: 'elf-ears', photo: 'elfHeadpiece', category: 'Costume pieces', type: 'Horns and ears', condition: 'New', kind: 'For sale', title: 'Elf ears and beaded headpiece', seller: 'ana', meta: 'Ana Lopez · Alameda · made to order', fact: 'Ships in 1 week', price: 45, label: 'Ears', section: 'collections' }),
  listing({ id: 'angel-wings', photo: 'angelWingsKid', category: 'Costume pieces', type: 'Wings', condition: 'Used', kind: 'Swap', title: 'Kid-size angel wings', seller: 'ana', meta: 'Ana Lopez · 3 mi · wants felt or ribbon', fact: 'Pickup this week', label: 'Wings', section: 'swaps', wants: ['Felt sheets', 'Satin ribbon'] }),
  listing({ id: 'lolita-dress', photo: 'lolitaDress', category: 'Finished costume', type: 'Adult', condition: 'Used', kind: 'For sale', title: 'Cream lolita dress, size M', seller: 'june', meta: 'June Park · Sacramento · worn once', fact: 'Ships in 2–3 days', price: 95, label: 'Dress', section: 'collections', feature: true, about: 'Three tiers of lace, with the petticoat. Dry-cleaned.' }),
  listing({ id: 'military-uniform', photo: 'militaryUniform', category: 'Finished costume', type: 'Adult', condition: 'Used', kind: 'For sale', title: 'Parade uniform with tall hat', seller: 'june', meta: 'June Park · Sacramento · stage-worn', fact: 'Ships in 3–5 days', price: 140, label: 'Uniform', section: 'collections' }),
  listing({ id: 'bat-wings', photo: 'batWings', category: 'Finished costume', type: 'Kids', condition: 'Used', kind: 'Free', title: 'Kids bat-wing costume, age 4–6', seller: 'kai', meta: 'Kai Morgan · Fremont · outgrown', fact: 'Pickup this week', label: 'Kids', section: 'swaps' }),
  listing({ id: 'baby-pumpkin', photo: 'babyPumpkin', category: 'Finished costume', type: 'Kids', condition: 'Used', kind: 'Swap', title: 'Baby pumpkin suit, 12–18 mo', seller: 'kai', meta: 'Kai Morgan · Fremont · wants a size up', fact: 'Pickup or ship', label: 'Kids', section: 'swaps', wants: ['Toddler costume, 2T–3T'] }),
  listing({ id: 'pixie-dog', photo: 'pixieDog', category: 'Finished costume', type: 'Pet', condition: 'Used', kind: 'For sale', title: 'Pixie dog costume, size S', seller: 'kai', meta: 'Kai Morgan · Fremont · worn once', fact: 'Ships in 1–2 days', price: 18, label: 'Pet', section: 'collections' }),
  listing({ id: 'vampire-cape-dog', photo: 'vampireDog', category: 'Finished costume', type: 'Pet', condition: 'New', kind: 'For sale', title: 'Dog vampire cape, S–L', seller: 'rosa', meta: 'Rosa Diaz · Berkeley · made to order', fact: 'Made in 1 week', price: 28, label: 'Pet', section: 'collections' }),
  listing({ id: 'pumpkin-hats', photo: 'pumpkinHats', category: 'Apparel & accessories', type: 'Hats and headpieces', condition: 'New', kind: 'For sale', title: 'Knit pumpkin hats, baby to adult', seller: 'kai', meta: 'Kai Morgan · Fremont · hand-knit', fact: 'Ships in 3–5 days', price: 22, label: 'Hats', section: 'collections' }),
  listing({ id: 'longsword', photo: 'swordTrees', category: 'Props', type: 'Convention-safe weapons', condition: 'New', kind: 'For sale', title: 'Foam-core longsword, con-safe', seller: 'dev', meta: 'Dev Patel · Oakland · made to order', fact: 'Made in 1–2 weeks', price: 85, label: 'Prop', section: 'collections' }),
  // Materials and supplies
  listing({ id: 'fabric-swatches', photo: 'fabricSwatches', category: 'Materials & supplies', type: 'Fabric', condition: 'Offcuts', kind: 'For sale', title: 'Fabric swatch bundle, 40 pieces', seller: 'june', meta: 'June Park · Sacramento · cottons and blends', fact: 'Ships in 1–2 days', price: 12, label: 'Fabric', section: 'collections', about: 'Leftover swatches from gown fittings. Good for patches, pockets and testing paint.' }),
  listing({ id: 'red-satin', photo: 'redFabric', category: 'Materials & supplies', type: 'Fabric', condition: 'New', kind: 'For sale', title: 'Red satin, 4 yd', seller: 'june', meta: 'June Park · Sacramento · uncut', fact: 'Ships in 1–2 days · or pickup', price: 32, label: 'Fabric', section: 'collections' }),
  listing({ id: 'felt-stack', photo: 'feltStack', category: 'Materials & supplies', type: 'Fabric', condition: 'New', kind: 'Swap', title: 'Craft felt, 30 sheets', seller: 'kai', meta: 'Kai Morgan · Fremont · wants foam clay', fact: 'Pickup this week', label: 'Felt', section: 'swaps', wants: ['Foam clay', 'Hot glue sticks'] }),
  listing({ id: 'leather-strips', photo: 'leatherStrips', category: 'Materials & supplies', type: 'Offcuts and scraps', condition: 'Offcuts', kind: 'For sale', title: 'Leather strips and scraps, 1 lb', seller: 'ana', meta: 'Ana Lopez · Alameda · veg-tan', fact: 'Ships in 2–3 days', price: 15, label: 'Leather', section: 'collections' }),
  listing({ id: 'foam-bevel', photo: 'foamBevel', category: 'Patterns', type: 'Armor and foam templates', condition: 'New', kind: 'For sale', title: 'Beveled armor templates (PDF)', seller: 'sam', meta: 'Sam Ortega · digital download', fact: 'Instant download', price: 12, label: 'Pattern', section: 'collections', about: 'Printable templates for gauntlets and greaves, with the bevel angles marked.' }),
  // Tools and equipment
  listing({ id: 'glue-gun', photo: 'glueGun', category: 'Tools & equipment', type: 'Glue guns', condition: 'Used', kind: 'Free', title: 'Mini hot glue gun', seller: 'dev', meta: 'Dev Patel · Oakland · works fine', fact: 'Pickup this week', label: 'Tool', section: 'swaps' }),
  listing({ id: 'sewing-machine', photo: 'sewingTable', category: 'Tools & equipment', type: 'Sewing machines', condition: 'Used', kind: 'For sale', title: 'Sewing machine with table', seller: 'june', meta: 'June Park · Sacramento · serviced in May', fact: 'Pickup only', price: 120, label: 'Tool', section: 'collections', feature: true, about: 'Reliable home machine with a sturdy table. Comes with feet, bobbins and the manual.' }),
  listing({ id: 'thread-spools', photo: 'threadSpools', category: 'Materials & supplies', type: 'Sewing notions', condition: 'Used', kind: 'Swap', title: 'Wooden thread spools, 20 colors', seller: 'june', meta: 'June Park · Sacramento · wants trim', fact: 'Pickup or ship', label: 'Thread', section: 'swaps', wants: ['Lace trim', 'Buttons'] }),
  listing({ id: 'modern-sewing-machine', photo: 'sewingMachine', category: 'Tools & equipment', type: 'Sewing machines', condition: 'Used', kind: 'For sale', title: 'Beginner sewing machine', seller: 'kai', meta: 'Kai Morgan · Fremont · upgraded', fact: 'Pickup only', price: 70, label: 'Tool', section: 'collections', about: 'Simple and sturdy, a good first machine. Foot pedal, bobbins and cover included.' }),
  listing({ id: 'bunny-hoods', photo: 'bunnyHoods', category: 'Apparel & accessories', type: 'Hats and headpieces', condition: 'New', kind: 'For sale', title: 'Bunny-ear hoods, parent and kid', seller: 'rosa', meta: 'Rosa Diaz · Berkeley · made to order', fact: 'Made in 1 week', price: 38, label: 'Hoods', section: 'collections', feature: true, about: 'Soft knit hoods with floppy ears, sold as a matching pair.' }),
];

/** Works in progress on each maker's profile (Projects tab). */
export type MakerProject = { id: string; maker: PersonId; title: string; meta: string; photo: LibraryKey };

export const makerProjects: MakerProject[] = [
  { id: 'mech-suit', maker: 'dev', title: 'Mech suit build', meta: 'In progress · 60% · foam over a PVC frame', photo: 'mechSuit' },
  { id: 'led-helmet-v2', maker: 'dev', title: 'Visor helmet, version 2', meta: 'Testing brighter LEDs', photo: 'ledHelmet' },
  { id: 'armor-bevels', maker: 'sam', title: 'Gauntlet set', meta: 'In progress · beveling the edges', photo: 'foamBevel' },
  { id: 'knight-repaint', maker: 'sam', title: 'Knight armor repaint', meta: 'Weathering pass 2 of 3', photo: 'knightArmor' },
  { id: 'dress-form', maker: 'june', title: 'Bridal party gowns', meta: 'Fittings this week · 3 of 5 cut', photo: 'dressForm' },
  { id: 'red-bustle', maker: 'june', title: 'Bustle for the red dress', meta: 'Draping the back', photo: 'redFabric' },
  { id: 'foil-helmet', maker: 'kai', title: 'DIY astronaut helmet', meta: 'Workshop project · paper and foil', photo: 'foilHelmet' },
  { id: 'tank-v2', maker: 'kai', title: 'Cardboard tank, take two', meta: 'Adding a turret that turns', photo: 'cardboardTank' },
  { id: 'felt-crowns', maker: 'kai', title: 'Felt crowns for a party', meta: '12 crowns · 5 done', photo: 'feltStack' },
  { id: 'archangel-v2', maker: 'ana', title: 'Archangel wings, travel version', meta: 'Hinging the frame', photo: 'archangelWings' },
  { id: 'textile-masks', maker: 'ana', title: 'Scrap-fabric masks', meta: 'Series of 4 · 2 done', photo: 'textileMask' },
  { id: 'gold-masks', maker: 'ana', title: 'Masquerade order', meta: '6 masks · painting', photo: 'masksFlatLay' },
  { id: 'glow-wings-kid', maker: 'rosa', title: 'Glow wings, kid size', meta: 'Wiring the fiber optics', photo: 'glowWings' },
  { id: 'owl-mask-set', maker: 'rosa', title: 'Owl masks for a family', meta: '3 masks · cutting feathers', photo: 'owlMask' },
  { id: 'wig-commission', maker: 'dani', title: 'Rainbow wig commission', meta: 'Wefting color 4 of 7', photo: 'rainbowStreet' },
  { id: 'twin-tails', maker: 'dani', title: 'Twin tails, second pair', meta: 'Styling', photo: 'pinkWigCosplay' },
  { id: 'cyborg-wings', maker: 'alex', title: 'Cyborg wings, lighter frame', meta: 'Reprinting the joints', photo: 'wingedCyborg' },
  { id: 'group-ears', maker: 'alex', title: 'Ears and tails for the group', meta: '5 sets · sewing', photo: 'groupCosplayOutdoors' },
];

/** The tools each maker works with (Tools tab). */
export const makerTools: Partial<Record<PersonId, string[]>> = {
  rosa: ['Sewing machine', 'Serger', 'Hot glue gun', 'Fiber-optic kit'],
  sam: ['Heat gun', 'Rotary tool', 'Utility knife', 'Airbrush'],
  dev: ['3D printer', 'Soldering iron', 'Heat gun', 'Mini hot glue gun'],
  dani: ['Wig steamer', 'Thinning shears', 'Wig head and clamp', 'Ventilating needle'],
  ana: ['Leather punch', 'Wire cutters', 'Feather trimmer', 'Hot glue gun'],
  june: ['Sewing machine', 'Dress form', 'Grommet press', 'Tailor’s ham'],
  kai: ['Sewing machine', 'Knitting needles', 'Box cutter', 'Hot glue gun'],
  alex: ['Sewing machine', 'Heat gun', '3D printer', 'Airbrush'],
};

/** A maker's finished work: their posts, newest first. */
export const photoFor = (key: LibraryKey) => lib[key].image;
