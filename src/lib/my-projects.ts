import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

/**
 * Projects you've started (P6 · New project). Kept on this phone, per account, like fit models
 * and tutorials. A new account starts with none, so the Projects tab is a blank slate.
 * Logged out, they live until the app closes.
 */
export type ProjectPieceHow = 'Commission' | 'Me' | 'Buy' | 'Swap' | 'Not decided';
export type MyProject = {
  id: string;
  name: string;
  /** Fit model id, or null when it's left open. */
  who: string | null;
  notes: string;
  pieces: { name: string; how: ProjectPieceHow }[];
  visibility: string | null;
  createdAt: string;
};

const keyFor = (userId: string) => `projects.v1.${userId}`;
const listeners = new Set<() => void>();
let signedOut: MyProject[] = [];

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

async function load(userId: string | null): Promise<MyProject[]> {
  if (!userId) return signedOut;
  try {
    const raw = await AsyncStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as MyProject[]) : [];
  } catch {
    return [];
  }
}

export async function saveProject(p: Omit<MyProject, 'id' | 'createdAt'>) {
  const project: MyProject = { ...p, id: `p${Date.now()}`, createdAt: new Date().toISOString() };
  const userId = await currentUserId();
  const next = [project, ...(await load(userId))];
  if (userId) await AsyncStorage.setItem(keyFor(userId), JSON.stringify(next));
  else signedOut = next;
  listeners.forEach((l) => l());
  return project;
}

/**
 * The fit model picked on a new project's look board before the project is created, handed
 * back to the New project form so it shows there too.
 */
const draftListeners = new Set<(id: string) => void>();
export function pickDraftWho(id: string) {
  draftListeners.forEach((l) => l(id));
}
export function onDraftWho(listener: (id: string) => void) {
  draftListeners.add(listener);
  return () => {
    draftListeners.delete(listener);
  };
}

/** Changes one of your projects (for now, who wears it, chosen on its look board). */
export async function updateProject(id: string, patch: Partial<Pick<MyProject, 'who'>>) {
  const userId = await currentUserId();
  const next = (await load(userId)).map((p) => (p.id === id ? { ...p, ...patch } : p));
  if (userId) await AsyncStorage.setItem(keyFor(userId), JSON.stringify(next));
  else signedOut = next;
  listeners.forEach((l) => l());
}

/** Your projects, newest first. `ready` is false until they've loaded. */
export function useMyProjects(): { ready: boolean; projects: MyProject[] } {
  const [state, setState] = useState<{ ready: boolean; projects: MyProject[] }>({ ready: false, projects: [] });
  useEffect(() => {
    let live = true;
    const refresh = async () => {
      const projects = await load(await currentUserId());
      if (live) setState({ ready: true, projects });
    };
    refresh();
    listeners.add(refresh);
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      refresh();
    });
    return () => {
      live = false;
      listeners.delete(refresh);
      sub.subscription.unsubscribe();
    };
  }, []);
  return state;
}
