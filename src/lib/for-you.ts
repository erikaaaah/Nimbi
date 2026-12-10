import type { Post } from '@/data/hallola';
import { detailsFor } from '@/data/post-details';
import type { MyProfile } from '@/lib/my-profile';

/**
 * Discover's For you, picked from your account: the styles and goals you chose in onboarding (or
 * Edit profile) and your skills. Two people with different picks see different feeds. Signed out,
 * or with nothing picked yet, Discover keeps the Figma order instead (see `hasPicks`).
 */

const text = (p: Post) => `${p.title} ${p.blurb} ${p.meta}`.toLowerCase();
const has = (p: Post, ...themes: string[]) => p.themes.some((t) => themes.includes(t));
const isKids = (p: Post) => /kids'|pet costumes/i.test(p.meta);

/** Each onboarding style tile, as the posts it matches. */
const STYLE_MATCH: Record<string, (p: Post) => boolean> = {
  Fantasy: (p) => has(p, 'Fantasy'),
  'Sci-fi': (p) => has(p, 'Sci-fi'),
  Spooky: (p) => has(p, 'Halloween', 'Horror'),
  Whimsical: (p) => /fairy|pixie|wing|elf|flower|petal|storybook/.test(text(p)) || (has(p, 'Fantasy') && isKids(p)),
  Historical: (p) => has(p, 'Historical', 'Renaissance', 'Steampunk'),
  Anime: (p) => has(p, 'Anime'),
  'Heroes and villains': (p) => has(p, 'Superheroes') || /hero|villain|vigilante|comic/.test(text(p)),
  Creatures: (p) => /creature|mask|monster|panda|lion|wolf|owl/.test(text(p)),
  'Cute and cozy': isKids,
};

/** A style someone typed ("superheroes", "cottagecore"): match it against themes and words. */
function typedMatch(style: string) {
  const word = style.toLowerCase().replace(/(es|s)$/, '');
  return (p: Post) => word.length > 2 && (p.themes.some((t) => t.toLowerCase().includes(word)) || text(p).includes(word));
}

/** Skills and crafts from onboarding, as the crafts on posts. */
const SKILL_CRAFTS: [RegExp, string[]][] = [
  [/needlework|sewing|pattern|alteration|embroider/i, ['Sewing']],
  [/knit|crochet/i, ['Knitting and crochet']],
  [/foam|armor|worbla|heat forming/i, ['Foam', 'Foam armor']],
  [/prop|3d/i, ['Props', '3D printing']],
  [/wig/i, ['Wigs']],
  [/clay|sculpt/i, ['Clay sculpture']],
  [/paint|weather/i, ['Painting']],
  [/light|led/i, ['Props', '3D printing']],
  [/leather/i, ['Leatherwork', 'Leather']],
  [/makeup|sfx/i, ['Makeup and SFX']],
];

export const hasPicks = (me: MyProfile) => !!(me.styles?.length || me.goals?.length || me.skills?.length);

function score(p: Post, me: MyProfile) {
  // Styles lead (5 each); goals and skills only reorder within them (3 at most).
  let s = 0;
  for (const style of me.styles ?? []) if ((STYLE_MATCH[style] ?? typedMatch(style))(p)) s += 5;

  const crafts = new Set((me.skills ?? []).flatMap((k) => SKILL_CRAFTS.filter(([re]) => re.test(k)).flatMap(([, c]) => c)));
  if (p.crafts.some((c) => crafts.has(c))) s += 1;

  const goals = me.goals ?? [];
  const d = detailsFor(p.id);
  // Want it made: makers who take commissions or sell what they make.
  if (goals.includes('Get a costume made') && (d?.madeFor === 'client' || d?.sale)) s += 1;
  // Making it yourself: builds you could follow.
  if (goals.includes('Make it myself, with help')) s += p.level === 'Beginner' ? 2 : p.level === 'Intermediate' ? 1 : 0;
  // Selling: other makers' commissions and shops, and the ambitious builds.
  if (goals.includes('Sell or take commissions')) s += (d?.madeFor === 'client' ? 1 : 0) + (d?.sale ? 1 : 0) + (p.level === 'Advanced' ? 1 : 0);
  // Shopping: things you can buy now.
  if (goals.includes('Shop') && d?.sale) s += 1;
  return s;
}

/** Best matches first; ties keep the usual order, and no maker shows up twice in a row when it can be helped. */
export function rankForYou(posts: Post[], me: MyProfile): Post[] {
  const ranked = posts.map((p, i) => ({ p, i, s: score(p, me) })).sort((a, b) => b.s - a.s || a.i - b.i);
  const out: Post[] = [];
  const left = ranked.map((r) => r.p);
  while (left.length) {
    const prev = out[out.length - 1];
    const at = left.findIndex((p) => p.author !== prev?.author);
    out.push(left.splice(at === -1 ? 0 : at, 1)[0]);
  }
  return out;
}

/** Making it yourself puts the tutorial before what's near you; selling, shopping or swapping puts the Market first. */
export const tutorialFirst = (me: MyProfile) =>
  !!me.goals?.includes('Make it myself, with help') && !me.goals.some((g) => g === 'Swap materials' || g === 'Sell or take commissions' || g === 'Shop');
