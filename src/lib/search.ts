import { listings, people, posts, type Listing, type Post } from '@/data/hallola';
import { detailsFor } from '@/data/post-details';

/**
 * Search (D4): finds the posts and Market listings a search is about. Everything a post says counts
 * (title, caption, description, materials, steps, tools, themes, crafts, who made it, and its
 * pieces), so "pointy ears" finds the elf ears, the forest elf and the group's ears and tails.
 * New posts and listings are searchable as soon as they're added to the data.
 */

/** Words too common to search on. */
const STOP = new Set(['a', 'an', 'and', 'the', 'for', 'of', 'to', 'with', 'in', 'on', 'my', 'i', 'me', 'some', 'how', 'make', 'made']);

/** Other words people use for the same thing: searching one also finds the others. */
const ALSO: Record<string, string[]> = {
  pointy: ['elf', 'elven', 'pointed'],
  pointed: ['pointy', 'elf'],
  elf: ['elven', 'pointy'],
  elves: ['elf', 'elven'],
  ear: ['ears'],
  prosthetic: ['prosthetics', 'silicone', 'latex', 'sfx'],
  fairy: ['fae', 'pixie'],
  wing: ['wings'],
  armour: ['armor'],
  armor: ['armour'],
  wig: ['wigs', 'hair'],
  kid: ['kids', 'child', 'children'],
  kids: ['kid', 'child', 'children'],
  makeup: ['sfx', 'prosthetic'],
};

/** "Ears" and "ear" match each other; so do "wings" and "wing". */
const stem = (w: string) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

const tokens = (text: string) => text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter(Boolean).map(stem);

/** The words someone searched, each with the words that count as the same. Common words are left out. */
function terms(q: string) {
  return q
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9-]/g, ''))
    .filter((w) => w && !STOP.has(w))
    .map((w) => {
      const s = stem(w);
      return [...new Set([s, ...(ALSO[w] ?? []).map(stem), ...(ALSO[s] ?? []).map(stem)])];
    });
}

/**
 * How well some text fits the search: each searched word found in the title counts 3, anywhere else
 * 1 (a word that only matches through another word for it counts half). 0 means no word matched.
 */
function score(title: string, body: string, search: string[][]) {
  const t = new Set(tokens(title));
  const b = new Set(tokens(body));
  const has = (set: Set<string>, w: string) => set.has(w) || (w.length >= 4 && [...set].some((x) => x.startsWith(w)));
  let total = 0;
  let matched = 0;
  for (const [word, ...also] of search) {
    const hit = has(t, word) ? 3 : has(b, word) ? 1 : also.some((a) => has(t, a)) ? 1.5 : also.some((a) => has(b, a)) ? 0.5 : 0;
    if (hit) matched += 1;
    total += hit;
  }
  // Matching every word you typed puts it ahead of matching only some.
  return matched === search.length ? total + 10 : total;
}

const postText = (p: Post) => {
  const d = detailsFor(p.id);
  const pieces = d?.pieces.flatMap((x) => [x.name, ...(x.materials ?? []), ...(x.tools ?? []), ...(x.how ?? [])]) ?? [];
  return [p.blurb, p.description, p.note, p.meta, p.kind, p.imageLabel, people[p.author]?.name, ...p.materials, ...p.steps, ...p.tools, ...p.themes, ...p.crafts, ...pieces]
    .filter(Boolean)
    .join(' ');
};

const listingText = (l: Listing) =>
  [l.about, l.category, l.type, l.label, l.meta, l.short, l.kind, people[l.seller]?.name, ...(l.wants ?? []), ...(l.facts ?? []).map((f) => `${f.label} ${f.value}`)].filter(Boolean).join(' ');

function rank<T>(items: T[], title: (x: T) => string, body: (x: T) => string, q: string): T[] {
  const search = terms(q);
  if (!search.length) return items;
  return items
    .map((x, i) => ({ x, i, s: score(title(x), body(x), search) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((r) => r.x);
}

/**
 * Mixes makers: keeps the best-first order, but never two posts by the same maker in a row while
 * someone else's post is still waiting, so one busy maker doesn't fill the whole screen.
 */
function mixMakers(found: Post[]) {
  const left = [...found];
  const out: Post[] = [];
  while (left.length) {
    const last = out[out.length - 1]?.author;
    const next = left.findIndex((p) => p.author !== last);
    out.push(...left.splice(next === -1 ? 0 : next, 1));
  }
  return out;
}

/** Posts that fit the search, best first, with makers mixed. Posts kept out of public feeds never show. */
export const searchPosts = (q: string) =>
  mixMakers(
    rank(
      posts.filter((p) => !p.demoOnly),
      (p) => p.title,
      postText,
      q,
    ),
  );

/** Market listings that fit the search, best first. */
export const searchListings = (q: string) => rank(listings, (l) => l.title, listingText, q);
