import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

/**
 * Projects you've started (P6 · New project). Kept on this phone, per account, like fit models
 * and tutorials. A new account starts with none, so the Projects tab is a blank slate.
 * Logged out, they live until the app closes.
 */
export type ProjectPieceHow = 'Commission' | 'Me' | 'Buy' | 'Swap' | 'Not decided';
/** A piece of the look, with what's been added to it on the look board. */
export type ProjectPiece = {
  name: string;
  how: ProjectPieceHow;
  note?: string;
  /** Pictures, as files kept on this phone. */
  photos?: string[];
  /** Voice notes, as files kept on this phone. */
  voices?: { uri: string; seconds: number }[];
};
export type MyProject = {
  id: string;
  name: string;
  /** Fit model id, or null when it's left open. */
  who: string | null;
  notes: string;
  pieces: ProjectPiece[];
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

/**
 * A look board opened from New project, before the project exists: its name and pieces (with
 * notes, pictures and voice notes) go back to the New project form, so Create project keeps them.
 */
let draftBoard: { name: string; pieces: ProjectPiece[] } | null = null;
const boardListeners = new Set<(b: { name: string; pieces: ProjectPiece[] }) => void>();
export function setDraftBoard(board: { name: string; pieces: ProjectPiece[] } | null, tell = true) {
  draftBoard = board;
  if (board && tell) boardListeners.forEach((l) => l(board));
}
export function getDraftBoard() {
  return draftBoard;
}
export function onDraftBoard(listener: (b: { name: string; pieces: ProjectPiece[] }) => void) {
  boardListeners.add(listener);
  return () => {
    boardListeners.delete(listener);
  };
}

/**
 * Copies a picture or recording the phone gave us (often in a cache it may clear) into the app's
 * own folder, so it's still there next time. On the web, or if copying fails, keeps the address.
 */
export function keepFile(uri: string): string {
  if (Platform.OS === 'web' || !uri.startsWith('file:')) return uri;
  try {
    const dir = new Directory(Paths.document, 'project-media');
    dir.create({ intermediates: true, idempotent: true });
    if (uri.startsWith(dir.uri)) return uri;
    const from = new File(uri);
    const to = new File(dir, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${from.name}`);
    from.copy(to);
    return to.uri;
  } catch {
    return uri;
  }
}

/** Changes one of your projects: who wears it, its name, or its pieces (from its look board). */
export async function updateProject(id: string, patch: Partial<Pick<MyProject, 'who' | 'name' | 'pieces'>>) {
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
