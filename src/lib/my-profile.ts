import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

/**
 * Your own profile: what you entered in onboarding and Edit profile.
 *
 * Stored on your Supabase account (auth user metadata), so it follows you to any phone you
 * log in on. Only display information goes here: nothing private, nothing used to decide
 * what you're allowed to do. The photo is the phone's own file for now, so it shows on the
 * phone you picked it on until photos are uploaded to Supabase Storage.
 */
export type Socials = { Instagram?: string; TikTok?: string; YouTube?: string; Pinterest?: string };

/**
 * How the profile photo sits in its circle: zoom (1 = fills the circle) and how far it's
 * moved, as a share of the circle's width (0 = centered). Kept with the photo so the
 * original stays untouched and can be re-adjusted any time.
 */
export type PhotoCrop = { scale: number; x: number; y: number };

export type MyProfile = {
  name?: string;
  studio?: string;
  bio?: string;
  area?: string;
  level?: string;
  skills?: string[];
  /** Styles picked in onboarding (O3) or Edit profile, plus anything typed. They shape Discover's For you. */
  styles?: string[];
  /** What you'd like to do (O4): commission, make it yourself, sell, swap. Also shapes For you. */
  goals?: string[];
  photo?: string;
  photoCrop?: PhotoCrop;
  socials?: Socials;
};

/** Signed in or not (null while checking), and what you've entered so far. */
export type MyProfileState = { signedIn: boolean | null; profile: MyProfile; email?: string };

const FIELDS: (keyof MyProfile)[] = ['name', 'studio', 'bio', 'area', 'level', 'skills', 'styles', 'goals', 'photo', 'photoCrop', 'socials'];

function pick(meta: Record<string, unknown> | undefined): MyProfile {
  const out: Record<string, unknown> = {};
  for (const k of FIELDS) if (meta?.[k] !== undefined && meta[k] !== null) out[k] = meta[k];
  return out as MyProfile;
}

/** Saves part of your profile to your account. Does nothing when signed out. */
export async function saveProfile(patch: MyProfile) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return { ok: false as const, message: 'Log in to save your profile.' };
  const { error } = await supabase.auth.updateUser({ data: patch });
  return error ? { ok: false as const, message: error.message } : { ok: true as const };
}

/** Your profile, kept current: it updates as soon as you save (or log in or out). */
export function useMyProfile(): MyProfileState {
  const [state, setState] = useState<MyProfileState>({ signedIn: null, profile: {} });
  // Your login email comes from the account itself, not from the profile fields.
  useEffect(() => {
    let live = true;
    supabase.auth.getSession().then(({ data }) => {
      if (live) setState({ signedIn: !!data.session, profile: pick(data.session?.user.user_metadata), email: data.session?.user.email });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (live) setState({ signedIn: !!session, profile: pick(session?.user.user_metadata), email: session?.user.email });
    });
    return () => {
      live = false;
      sub.subscription.unsubscribe();
    };
  }, []);
  return state;
}

/** A link for a social handle, whether someone typed "@name", "name" or a full URL. */
export function socialUrl(kind: keyof Socials, value: string) {
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  const handle = v.replace(/^@/, '');
  switch (kind) {
    case 'Instagram':
      return `https://instagram.com/${handle}`;
    case 'TikTok':
      return `https://www.tiktok.com/@${handle}`;
    case 'YouTube':
      return `https://www.youtube.com/@${handle}`;
    case 'Pinterest':
      return `https://www.pinterest.com/${handle}`;
  }
}

/**
 * Turns a pasted profile link (or a typed handle) into what the field should hold.
 * "https://www.instagram.com/erika.makes/?igsh=abc" becomes "@erika.makes". Short share
 * links (tiktok.com/t/…, pin.it/…) can't be read without the internet, so they're kept
 * as links; they still open the right profile. Returns null when it isn't for this site.
 */
export function handleFromText(kind: keyof Socials, text: string): string | null {
  const t = text.trim();
  if (!t) return null;
  if (!/^(https?:\/\/|www\.)|\.(com|it)\//i.test(t)) {
    // Not a link: treat it as a handle if it looks like one.
    const h = t.replace(/^@/, '');
    return /^[A-Za-z0-9._-]{1,60}$/.test(h) ? `@${h}` : null;
  }
  const url = t.startsWith('http') ? t : `https://${t}`;
  let path = '';
  let host = '';
  try {
    const u = new URL(url);
    host = u.hostname.replace(/^www\.|^m\./, '');
    path = u.pathname;
  } catch {
    return null;
  }
  const first = path.split('/').filter(Boolean)[0] ?? '';
  switch (kind) {
    case 'Instagram':
      if (host !== 'instagram.com') return null;
      return first && !['p', 'reel', 'stories', 'explore'].includes(first) ? `@${first}` : null;
    case 'TikTok':
      if (!host.endsWith('tiktok.com')) return null;
      return first.startsWith('@') ? first : url;
    case 'YouTube':
      if (!host.endsWith('youtube.com') && host !== 'youtu.be') return null;
      return first.startsWith('@') ? first : url;
    case 'Pinterest':
      if (host === 'pin.it') return url;
      if (!host.includes('pinterest.')) return null;
      return first && first !== 'pin' ? `@${first}` : null;
  }
}

/** Where "Find mine" goes: the app if it's installed, otherwise the website. */
export const SOCIAL_APPS: Record<keyof Socials, { app: string; web: string }> = {
  Instagram: { app: 'instagram://app', web: 'https://www.instagram.com/' },
  TikTok: { app: 'snssdk1233://', web: 'https://www.tiktok.com/' },
  YouTube: { app: 'youtube://', web: 'https://m.youtube.com/' },
  Pinterest: { app: 'pinterest://', web: 'https://www.pinterest.com/' },
};
