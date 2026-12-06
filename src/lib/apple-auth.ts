import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

/**
 * Sign in with Apple, through Supabase.
 *
 * The phone shows Apple's own sheet, Apple hands back a signed token, and Supabase
 * turns that token into a Hallola session (signInWithIdToken). iPhone only: Android
 * and the web have no native Sign in with Apple, so the button is hidden there.
 *
 * Supabase setup (Authentication → Providers → Apple): turn Apple on and list every
 * app that signs in under "Client IDs": `host.exp.Exponent` while testing in Expo Go,
 * and the app's bundle ID once it runs as its own build.
 */

/** True once we know this phone can show Sign in with Apple. */
export function useAppleSignInAvailable() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AppleAuthentication.isAvailableAsync().then(setAvailable, () => setAvailable(false));
  }, []);
  return available;
}

export type AppleSignInResult = { ok: true } | { ok: false; canceled: true } | { ok: false; canceled: false; message: string };

export async function signInWithApple(): Promise<AppleSignInResult> {
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
    });
    if (!credential.identityToken) {
      return { ok: false, canceled: false, message: 'Apple didn’t send a sign-in token. Try again.' };
    }
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken });
    if (error) return { ok: false, canceled: false, message: error.message };

    // Apple only shares the name the first time someone signs in, so keep it now.
    const name = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(' ');
    if (name) await supabase.auth.updateUser({ data: { name } });

    return { ok: true };
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return { ok: false, canceled: true };
    return { ok: false, canceled: false, message: 'Signing in with Apple didn’t work. Try again, or use your email.' };
  }
}
