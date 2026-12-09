-- Comments on Discover posts.
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- It's one block (a single statement), so editors that run one query at a time accept it.
--
-- Anyone signed in can read comments. You can only post as yourself and delete your own.
-- Posts are still placeholder content in the app (src/data), so post_id is the post's text id.

do $$
begin
  create table if not exists public.comments (
    id uuid primary key default gen_random_uuid(),
    post_id text not null check (char_length(post_id) between 1 and 100),
    user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
    -- The name and photo shown with the comment, copied from the commenter's profile when they post.
    author_name text not null check (char_length(author_name) between 1 and 80),
    author_photo text check (author_photo is null or author_photo ~ '^https://'),
    body text not null check (char_length(btrim(body)) between 1 and 1000),
    created_at timestamptz not null default now()
  );

  create index if not exists comments_post_id_created_at_idx on public.comments (post_id, created_at);

  alter table public.comments enable row level security;

  drop policy if exists "Signed-in people can read comments" on public.comments;
  create policy "Signed-in people can read comments"
    on public.comments for select
    to authenticated
    using (true);

  drop policy if exists "People comment as themselves" on public.comments;
  create policy "People comment as themselves"
    on public.comments for insert
    to authenticated
    with check (user_id = (select auth.uid()));

  drop policy if exists "People delete their own comments" on public.comments;
  create policy "People delete their own comments"
    on public.comments for delete
    to authenticated
    using (user_id = (select auth.uid()));

  revoke all on public.comments from anon;
  grant select, insert, delete on public.comments to authenticated;
end
$$;
