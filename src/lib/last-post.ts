/**
 * What someone just shared, handed from Share work (P2) to Posted (PC1). Kept in memory, not
 * in the URL, because a picked photo on the web is a long data string. Until posts are saved
 * to Supabase, this is the only place the post lives, so it's gone after the app reloads.
 */
export type LastPost = { title: string; photo?: string };

let lastPost: LastPost | null = null;

export function setLastPost(post: LastPost) {
  lastPost = post;
}

export function getLastPost() {
  return lastPost;
}
