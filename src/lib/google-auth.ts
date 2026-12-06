import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

/**
 * Sign in with Google, through Supabase.
 *
 * Google has no built-in sheet like Apple's, so the app opens Google's sign-in page,
 * Supabase finishes the sign-in, and then sends the person back into Hallola at
 * /auth/callback with their session in the address.
 *
 * - iPhone and Android (Expo Go too): the page opens in an in-app browser that closes
 *   itself when Supabase sends the person back, and we read the session from that address.
 * - Web: the whole tab goes to Google and comes back to /auth/callback, which finishes there.
 *
 * Supabase setup: Authentication → Providers → Google needs the Google Cloud OAuth
 * client ID and secret, and Authentication → URL Configuration → Redirect URLs has to
 * list every address the app comes back to (see `googleRedirectUrl`).
 */

WebBrowser.maybeCompleteAuthSession();

export type GoogleSignInResult = { ok: true } | { ok: false; canceled: true } | { ok: false; canceled: false; message: string };

/**
 * Where Supabase sends the person back to.
 * - Web: <this site>/auth/callback?next=…, and that page finishes the sign-in.
 * - iPhone and Android: always hallola://auth/callback, even in Expo Go. Supabase won't
 *   accept Expo Go's exp://<your computer's address>/… on its allow list, and it doesn't
 *   need to: the in-app sign-in browser catches the hallola:// address itself and hands it
 *   back to signInWithGoogle, which already knows where to go next.
 */
export function googleRedirectUrl(next: string) {
  if (Platform.OS !== 'web') return 'hallola://auth/callback';
  return Linking.createURL('auth/callback', { queryParams: { next } });
}

/** Reads a session out of the address Supabase sent the person back to, and signs them in with it. */
export async function finishSignInFromUrl(url: string): Promise<GoogleSignInResult> {
  const { queryParams } = Linking.parse(url);
  const fragment = new URLSearchParams(url.includes('#') ? url.split('#')[1] : '');
  const read = (key: string) => fragment.get(key) ?? (typeof queryParams?.[key] === 'string' ? (queryParams[key] as string) : undefined);

  const problem = read('error_description') ?? read('error');
  if (problem) return { ok: false, canceled: false, message: problem.replace(/\+/g, ' ') };

  const code = read('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return error ? { ok: false, canceled: false, message: error.message } : { ok: true };
  }

  const access_token = read('access_token');
  const refresh_token = read('refresh_token');
  if (access_token && refresh_token) {
    const { error } = await supabase.auth.setSession({ access_token, refresh_token });
    return error ? { ok: false, canceled: false, message: error.message } : { ok: true };
  }

  return { ok: false, canceled: false, message: 'Google didn’t send a sign-in back. Try again.' };
}

/** Google gives a full name; Hallola keeps it as `name`, like the email sign-up does. */
export async function keepGoogleName() {
  const { data } = await supabase.auth.getUser();
  const meta = data.user?.user_metadata ?? {};
  const google = (meta.full_name ?? meta.name) as string | undefined;
  if (google && !meta.name) await supabase.auth.updateUser({ data: { name: google } });
}

/**
 * Starts Google sign-in. `next` is the screen to go to afterwards.
 * On the web this leaves the page, so it only returns if something went wrong.
 */
export async function signInWithGoogle(next: string): Promise<GoogleSignInResult> {
  const redirectTo = googleRedirectUrl(next);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error || !data?.url) return { ok: false, canceled: false, message: error?.message ?? 'Google sign-in isn’t available right now.' };

  if (Platform.OS === 'web') {
    window.location.assign(data.url);
    return { ok: false, canceled: true };
  }

  try {
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== 'success') return { ok: false, canceled: true };
    const finished = await finishSignInFromUrl(result.url);
    if (finished.ok) await keepGoogleName();
    return finished;
  } catch {
    return { ok: false, canceled: false, message: 'Signing in with Google didn’t work. Try again, or use your email.' };
  }
}
