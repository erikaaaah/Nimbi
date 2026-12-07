import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

/**
 * Tutorials you've published (P7). Kept on this phone, per account, like fit models. Logged out,
 * they live until the app closes. Search's Tutorials results and the tutorial page read them.
 */
export type TutorialVideo =
  /** A video from your photos or the camera: a file on this phone. */
  | { kind: 'file'; uri: string; seconds?: number }
  /** A YouTube or Vimeo link. */
  | { kind: 'link'; url: string };

export type MyTutorial = {
  id: string;
  title: string;
  video?: TutorialVideo;
  /** A photo of the finished piece, on this phone. Shown where the tutorial is listed. */
  cover?: string;
  steps: string[];
  /** An optional photo for each step, in the same order as `steps`. */
  stepPhotos?: (string | null)[];
  /** General, Spooky, Gory or graphic, or Revealing: what families can filter out for kids. */
  content?: string;
  level?: string;
  need: string[];
  time?: string;
  createdAt: string;
};

const keyFor = (userId: string) => `tutorials.v1.${userId}`;
const listeners = new Set<() => void>();
let signedOut: MyTutorial[] = [];

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

async function load(userId: string | null): Promise<MyTutorial[]> {
  if (!userId) return signedOut;
  try {
    const raw = await AsyncStorage.getItem(keyFor(userId));
    return raw ? (JSON.parse(raw) as MyTutorial[]) : [];
  } catch {
    return [];
  }
}

export async function publishTutorial(t: Omit<MyTutorial, 'id' | 'createdAt'>) {
  const tutorial: MyTutorial = { ...t, id: `t${Date.now()}`, createdAt: new Date().toISOString() };
  const userId = await currentUserId();
  const next = [tutorial, ...(await load(userId))];
  if (userId) await AsyncStorage.setItem(keyFor(userId), JSON.stringify(next));
  else signedOut = next;
  listeners.forEach((l) => l());
  return tutorial;
}

export function useMyTutorials(): MyTutorial[] {
  const [list, setList] = useState<MyTutorial[]>([]);
  useEffect(() => {
    let live = true;
    const refresh = async () => {
      const next = await load(await currentUserId());
      if (live) setList(next);
    };
    refresh();
    listeners.add(refresh);
    return () => {
      live = false;
      listeners.delete(refresh);
    };
  }, []);
  return list;
}

/** The video ID from a YouTube link (watch, youtu.be, shorts or embed), or null. */
export function youtubeId(url: string) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  return m ? m[1] : null;
}

export const isVimeo = (url: string) => /vimeo\.com\/\d+/i.test(url);
export const isVideoLink = (url: string) => !!youtubeId(url) || isVimeo(url);

/** "2:05" from seconds. */
export function clock(seconds?: number) {
  if (!seconds) return '';
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
