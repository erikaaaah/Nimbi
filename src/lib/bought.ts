import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

/**
 * Things you bought that you added to your Collection's Bought shelf (a deal id from
 * `@/data/conversations`). Kept on this phone, per account, like projects. Logged out, they
 * live until the app closes.
 */
const keyFor = (userId: string) => `bought.v1.${userId}`;
const listeners = new Set<() => void>();
let signedOut: string[] = [];

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

async function load(userId: string | null): Promise<string[]> {
  if (!userId) return signedOut;
  const raw = await AsyncStorage.getItem(keyFor(userId));
  return raw ? (JSON.parse(raw) as string[]) : [];
}

/** Puts something you bought on your Bought shelf (once). */
export async function addBought(dealId: string) {
  const userId = await currentUserId();
  const now = await load(userId);
  if (now.includes(dealId)) return;
  const next = [dealId, ...now];
  if (userId) await AsyncStorage.setItem(keyFor(userId), JSON.stringify(next));
  else signedOut = next;
  listeners.forEach((l) => l());
}

/** The deal ids on your Bought shelf, newest first. */
export function useBought(): string[] {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    const refresh = async () => {
      try {
        const next = await load(await currentUserId());
        if (live) setIds(next);
      } catch {
        // Nothing to show if it can't be read.
      }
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
  return ids;
}
