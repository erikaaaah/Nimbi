import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

/**
 * Quotes a maker has sent, by conversation id (e.g. "domino").
 *
 * Kept on this phone only (AsyncStorage) until quotes are stored in Supabase, so a sent quote
 * survives a reload but isn't seen by the buyer or on another phone. Sketches are the phone's
 * own photo files.
 */
export type SentQuote = {
  total: string;
  deposit: string;
  ready: string;
  fit: string | null;
  note: string;
  sketches: string[];
  sentAt: string;
};

const key = (id: string) => `hallola.sentQuote.${id}`;
const listeners = new Set<() => void>();

export async function saveSentQuote(id: string, quote: SentQuote) {
  await AsyncStorage.setItem(key(id), JSON.stringify(quote));
  listeners.forEach((l) => l());
}

/** The quote sent in this conversation, or null; updates as soon as one is sent. */
export function useSentQuote(id: string): SentQuote | null {
  const [quote, setQuote] = useState<SentQuote | null>(null);
  useEffect(() => {
    let live = true;
    const refresh = async () => {
      const raw = await AsyncStorage.getItem(key(id));
      if (live) setQuote(raw ? (JSON.parse(raw) as SentQuote) : null);
    };
    refresh();
    listeners.add(refresh);
    return () => {
      live = false;
      listeners.delete(refresh);
    };
  }, [id]);
  return quote;
}
