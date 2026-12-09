/**
 * Sample comments from the app's placeholder people, so a post isn't empty before anyone has
 * commented. Each post gets two or three, never from the person who posted it. Real comments
 * (src/lib/comments.ts) show after these.
 */
import type { PostComment } from '@/lib/comments';
import { people, type PersonId } from './hallola';

const POOL: { person: PersonId; body: string }[] = [
  { person: 'marisol', body: 'My kids would lose their minds over this. How long did it take?' },
  { person: 'rosa', body: 'The finish on this is so clean. Love it.' },
  { person: 'dani', body: 'Saving this for next Halloween!' },
  { person: 'ana', body: 'The colors are perfect together.' },
  { person: 'sam', body: 'Great build. What did you seal it with?' },
  { person: 'june', body: 'Those seams! You can tell how much care went into this.' },
  { person: 'kai', body: 'We tried something like this last year. Yours came out so much better.' },
  { person: 'alex', body: 'Would you ever make one of these to order?' },
  { person: 'dev', body: 'Love seeing the pieces listed out. Super helpful.' },
  { person: 'marisol', body: 'This is exactly what my daughter asked for. Bookmarking it.' },
  { person: 'rosa', body: 'So good. Did you pattern this yourself?' },
  { person: 'ana', body: 'Okay, this made my day.' },
];

const WHEN = ['20m', '1h', '3h', '5h', '1d', '2d'];

/** A small number from the post id, so each post always gets the same samples. */
function seed(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export function sampleComments(postId: string, author: PersonId): PostComment[] {
  const h = seed(postId);
  const count = 2 + (h % 2);
  const picked: PostComment[] = [];
  for (let i = 0; picked.length < count && i < POOL.length; i++) {
    const c = POOL[(h + i * 5) % POOL.length];
    if (c.person === author || picked.some((p) => p.person === c.person)) continue;
    picked.push({ id: `sample-${postId}-${i}`, person: c.person, name: people[c.person].name, body: c.body, when: WHEN[(h + i) % WHEN.length] });
  }
  return picked;
}
