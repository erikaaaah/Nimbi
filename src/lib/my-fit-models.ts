import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type { FigureName } from '@/components/ds/artwork';
import { supabase } from '@/lib/supabase';

/**
 * Your fit models: the people (and pets) you make costumes for, with their measurements.
 *
 * Kept on this phone only (AsyncStorage), per account. Measurements are the most private
 * thing in Hallola: they leave the phone only with a request to the maker you choose.
 * Logged out, the app shows the demo family from the Figma screens instead.
 */
export type FitModelKind = 'child' | 'adult' | 'pet';
export type MyFitModel = {
  id: string;
  name: string;
  kind: FitModelKind;
  figure: FigureName;
  gender?: string | null;
  unit: string;
  values: Record<string, string>;
  size?: string;
  /** A photo of them, from this phone's camera or library. Stays on this phone. */
  photo?: string;
  updatedAt: string;
};

/** The demo family shown when nobody is logged in (Figma W1). */
export const DEMO_FIT_MODELS: MyFitModel[] = [
  { id: 'marisol', name: 'Marisol', kind: 'adult', figure: 'hourglass', unit: 'cm', values: { Height: '165', Chest: '88', Waist: '72', Hips: '96', Inseam: '76', Shoulders: '38' }, updatedAt: '2026-09-15' },
  // Mia's numbers are the ones on Figma C2 · Measurements.
  { id: 'mia', name: 'Mia', kind: 'child', figure: 'child', unit: 'cm', values: { Height: '132', Chest: '64', Waist: '58', Hips: '68', Inseam: '58', Shoulders: '30' }, updatedAt: '2026-10-12' },
  { id: 'leo', name: 'Leo', kind: 'child', figure: 'child', unit: 'in', values: { Height: '44', Chest: '23', Waist: '21', Hips: '24', Inseam: '19', Shoulders: '10' }, updatedAt: '2026-08-20' },
  { id: 'lola', name: 'Lola', kind: 'pet', figure: 'dog', unit: 'in', values: { 'Back length': '16', Neck: '12', Chest: '20' }, updatedAt: '2026-10-05' },
];

/** "6 measurements · Oct 2026" (or "Dog · …" for pets). */
export function fitModelDetail(m: MyFitModel) {
  const count = Object.values(m.values).filter((v) => v?.trim()).length;
  const when = new Date(m.updatedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const what = count ? `${count} measurement${count === 1 ? '' : 's'}` : 'No measurements yet';
  return m.kind === 'pet' ? `${m.figure.replace(/^./, (x) => x.toUpperCase())} · ${what} · ${when}` : `${what} · ${when}`;
}

const keyFor = (userId: string) => `fitModels.v1.${userId}`;
// Every screen showing fit models updates when one is saved.
const listeners = new Set<() => void>();

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

async function load(userId: string): Promise<MyFitModel[]> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as MyFitModel[]) : [];
  } catch {
    return [];
  }
}

/** Adds or updates a fit model for the logged-in account. Does nothing when logged out. */
export async function saveFitModel(model: MyFitModel) {
  const userId = await currentUserId();
  if (!userId) return { ok: false as const };
  const all = await load(userId);
  const next = all.some((m) => m.id === model.id) ? all.map((m) => (m.id === model.id ? model : m)) : [...all, model];
  await AsyncStorage.setItem(keyFor(userId), JSON.stringify(next));
  listeners.forEach((l) => l());
  return { ok: true as const };
}

export async function removeFitModel(id: string) {
  const userId = await currentUserId();
  if (!userId) return;
  const all = await load(userId);
  await AsyncStorage.setItem(keyFor(userId), JSON.stringify(all.filter((m) => m.id !== id)));
  listeners.forEach((l) => l());
}

/** Your fit models (empty until you add one), or the demo family when logged out. */
export function useMyFitModels(): { ready: boolean; demo: boolean; models: MyFitModel[] } {
  const [state, setState] = useState<{ ready: boolean; demo: boolean; models: MyFitModel[] }>({ ready: false, demo: false, models: [] });
  useEffect(() => {
    let live = true;
    const refresh = async () => {
      const userId = await currentUserId();
      const next = userId ? { ready: true, demo: false, models: await load(userId) } : { ready: true, demo: true, models: DEMO_FIT_MODELS };
      if (live) setState(next);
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
