-- Saves: posts you saved to your collection (Love, Want to learn) or to a project's look board.
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- It's one block (a single statement), so editors that run one query at a time accept it.
--
-- Saves are private: you can only see, add and remove your own.
-- Posts and projects aren't in Supabase yet, so post_id and project_id are the app's text ids.

do $$
begin
  create table if not exists public.saves (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
    post_id text not null check (char_length(post_id) between 1 and 100),
    -- love and learn are shelves in your collection; project is a project's look board.
    place text not null check (place in ('love', 'learn', 'project')),
    project_id text check ((place = 'project') = (project_id is not null) and char_length(coalesce(project_id, '')) <= 100),
    project_name text check (char_length(coalesce(project_name, '')) <= 120),
    created_at timestamptz not null default now()
  );

  create unique index if not exists saves_one_per_place_idx on public.saves (user_id, post_id, place, coalesce(project_id, ''));

  alter table public.saves enable row level security;

  drop policy if exists "People see their own saves" on public.saves;
  create policy "People see their own saves"
    on public.saves for select
    to authenticated
    using (user_id = (select auth.uid()));

  drop policy if exists "People save as themselves" on public.saves;
  create policy "People save as themselves"
    on public.saves for insert
    to authenticated
    with check (user_id = (select auth.uid()));

  drop policy if exists "People remove their own saves" on public.saves;
  create policy "People remove their own saves"
    on public.saves for delete
    to authenticated
    using (user_id = (select auth.uid()));

  revoke all on public.saves from anon;
  grant select, insert, delete on public.saves to authenticated;
end
$$;
