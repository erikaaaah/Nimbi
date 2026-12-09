import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

/**
 * Posts you've saved: to your collection (Love, Want to learn) or to a project's look board.
 * Stored in Supabase (table `saves`, see supabase/migrations/20261210000000_saves.sql) and
 * private to you. Logged out, saves live until the app closes.
 *
 * One shared copy for the whole app, so saving on a post shows at once on your profile and
 * on the project's look board.
 */
export type SavePlace = 'love' | 'learn' | 'project';
export type Save = { id: string; postId: string; place: SavePlace; projectId?: string; projectName?: string };

export const SHELF_NAME: Record<Exclude<SavePlace, 'project'>, string> = { love: 'Love', learn: 'Want to learn' };

type Row = { id: string; post_id: string; place: SavePlace; project_id: string | null; project_name: string | null };
type State = { ready: boolean; signedIn: boolean; notSetUp: boolean; problem?: string; saves: Save[] };

let state: State = { ready: false, signedIn: false, notSetUp: false, saves: [] };
let loadedFor: string | null | undefined;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

const toSave = (r: Row): Save => ({ id: r.id, postId: r.post_id, place: r.place, projectId: r.project_id ?? undefined, projectName: r.project_name ?? undefined });

const isMissingTable = (error: { code?: string; message?: string }) =>
  error.code === '42P01' || error.code === 'PGRST205' || /could not find the table/i.test(error.message ?? '');

async function load(userId: string | null) {
  if (loadedFor === userId) return;
  loadedFor = userId;
  if (!userId) return set({ ready: true, signedIn: false, notSetUp: false, problem: undefined, saves: [] });
  const { data, error } = await supabase.from('saves').select('id, post_id, place, project_id, project_name').order('created_at', { ascending: false });
  if (loadedFor !== userId) return;
  if (error) {
    return set({ ready: true, signedIn: true, saves: [], notSetUp: isMissingTable(error), problem: isMissingTable(error) ? undefined : 'Your saves didn’t load.' });
  }
  set({ ready: true, signedIn: true, notSetUp: false, problem: undefined, saves: (data ?? []).map(toSave) });
}

const same = (s: Save, postId: string, place: SavePlace, projectId?: string) =>
  s.postId === postId && s.place === place && (place !== 'project' || s.projectId === projectId);

/** Saves a post to a shelf, or to a project (give its id and name). Returns false if it didn't save. */
export async function addSave(postId: string, place: SavePlace, project?: { id: string; name: string }) {
  if (state.saves.some((s) => same(s, postId, place, project?.id))) return true;
  if (!state.signedIn) {
    set({ saves: [{ id: `local-${Date.now()}`, postId, place, projectId: project?.id, projectName: project?.name }, ...state.saves] });
    return true;
  }
  const { data, error } = await supabase
    .from('saves')
    .insert({ post_id: postId, place, project_id: project?.id ?? null, project_name: project?.name.slice(0, 120) ?? null })
    .select('id, post_id, place, project_id, project_name')
    .single();
  if (error || !data) {
    set(error && isMissingTable(error) ? { notSetUp: true } : { problem: 'That didn’t save. Try again.' });
    return false;
  }
  set({ notSetUp: false, problem: undefined, saves: [toSave(data), ...state.saves] });
  return true;
}

/** Takes a post off a shelf or out of a project. */
export async function removeSave(postId: string, place: SavePlace, projectId?: string) {
  const found = state.saves.find((s) => same(s, postId, place, projectId));
  if (!found) return;
  if (state.signedIn) {
    const { error } = await supabase.from('saves').delete().eq('id', found.id);
    if (error) return set({ problem: 'That didn’t remove. Try again.' });
  }
  set({ notSetUp: false, problem: undefined, saves: state.saves.filter((s) => s !== found) });
}

/** Everything you've saved, newest first, kept current across the app. */
export function useSaves(): State {
  const [snap, setSnap] = useState(state);
  useEffect(() => {
    const update = () => setSnap(state);
    listeners.add(update);
    supabase.auth.getSession().then(({ data }) => load(data.session?.user.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      load(session?.user.id ?? null);
    });
    update();
    return () => {
      listeners.delete(update);
      sub.subscription.unsubscribe();
    };
  }, []);
  return snap;
}
