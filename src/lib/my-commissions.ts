import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

/**
 * Your commission settings (P5): open or closed, slots, what you make, prices, turnaround, deposit.
 * Kept on this phone, per account, and blank until you set them. Logged out, the app shows
 * Sam's settings from the Figma screens instead.
 */
/** A price range for one thing you make (`name` is from What you make). */
export type PriceBand = { name: string; price: string };
export type CommissionSettings = {
  open: boolean;
  slots: number;
  makes: string[];
  bands: PriceBand[];
  turnaround: string | null;
  rush: boolean;
  rushFee: string;
  deposit: string | null;
  depositWhen: string | null;
};

export const EMPTY_COMMISSIONS: CommissionSettings = {
  open: false,
  slots: 0,
  makes: [],
  bands: [],
  turnaround: null,
  rush: false,
  rushFee: '',
  deposit: null,
  depositWhen: null,
};

/** Sam's settings, shown when nobody is logged in (Figma P5). */
export const DEMO_COMMISSIONS: CommissionSettings = {
  open: true,
  slots: 3,
  makes: ['Foam armor', 'Props', 'Helmets', 'Painting and weathering', 'Plans'],
  bands: [
    { name: 'Foam armor', price: '$300–$600' },
    { name: 'Props', price: '$75–$150' },
    { name: 'Helmets', price: '$150–$300' },
    { name: 'Painting and weathering', price: '$75–$150' },
    { name: 'Plans', price: '$25–$75' },
  ],
  turnaround: '2–3 weeks',
  rush: true,
  rushFee: '+20%',
  deposit: '40%',
  depositWhen: 'When the buyer accepts',
};

const keyFor = (userId: string) => `commissions.v1.${userId}`;
const listeners = new Set<() => void>();
// Logged out, edits live only until the app closes.
let demoState = DEMO_COMMISSIONS;

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

async function load(userId: string): Promise<CommissionSettings> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(userId));
    return raw ? { ...EMPTY_COMMISSIONS, ...(JSON.parse(raw) as Partial<CommissionSettings>) } : EMPTY_COMMISSIONS;
  } catch {
    return EMPTY_COMMISSIONS;
  }
}

/** Saves part of your commission settings. */
export async function saveCommissions(patch: Partial<CommissionSettings>) {
  const userId = await currentUserId();
  if (userId) {
    const next = { ...(await load(userId)), ...patch };
    await AsyncStorage.setItem(keyFor(userId), JSON.stringify(next));
  } else {
    demoState = { ...demoState, ...patch };
  }
  listeners.forEach((l) => l());
}

export function useMyCommissions(): { ready: boolean; demo: boolean; settings: CommissionSettings } {
  const [state, setState] = useState({ ready: false, demo: false, settings: EMPTY_COMMISSIONS });
  useEffect(() => {
    let live = true;
    const refresh = async () => {
      const userId = await currentUserId();
      const next = userId ? { ready: true, demo: false, settings: await load(userId) } : { ready: true, demo: true, settings: demoState };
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

/* ---------------------------------------------------- One-line summaries for the P5 rows */

export function makesSummary(makes: string[]) {
  if (!makes.length) return undefined;
  return makes.length > 3 ? `${makes.slice(0, 3).join(', ')} +${makes.length - 3} more` : makes.join(', ');
}

/** "From $40 · up to $600+", from the bands' prices. */
export function pricesSummary(bands: PriceBand[]) {
  const nums = bands.flatMap((b) => (b.price.match(/\d[\d,]*/g) ?? []).map((n) => Number(n.replace(/,/g, ''))));
  if (!nums.length) return undefined;
  const lo = Math.min(...nums);
  const hi = Math.max(...nums);
  const plus = bands.some((b) => new RegExp(`${hi.toLocaleString('en-US')}\\+|${hi}\\+`).test(b.price.replace(/\s/g, ''))) ? '+' : '';
  return lo === hi ? `$${lo.toLocaleString('en-US')}${plus}` : `From $${lo.toLocaleString('en-US')} · up to $${hi.toLocaleString('en-US')}${plus}`;
}

export function turnaroundSummary(s: CommissionSettings) {
  if (!s.turnaround) return undefined;
  return s.rush && s.rushFee.trim() ? `${s.turnaround} · rush ${s.rushFee.trim()}` : s.turnaround;
}

export function depositSummary(s: CommissionSettings) {
  if (!s.deposit) return undefined;
  return s.depositWhen ? `${s.deposit} ${s.depositWhen.charAt(0).toLowerCase()}${s.depositWhen.slice(1)}` : s.deposit;
}
