import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';

import { TextLink } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { finishSignInFromUrl, keepGoogleName } from '@/lib/google-auth';
import { supabase } from '@/lib/supabase';

/** Only go on to a screen inside the app, never to an address someone put in the link. */
const safeNext = (raw?: string | string[]) => {
  // The address goes through Supabase and back, so `next` can arrive encoded more than once.
  let next = typeof raw === 'string' ? raw : '';
  for (let i = 0; i < 3 && next.includes('%'); i++) {
    try {
      next = decodeURIComponent(next);
    } catch {
      break;
    }
  }
  return next.startsWith('/') && !next.startsWith('//') ? next : '/discover';
};

/**
 * Where Google sign-in comes back to (see `src/lib/google-auth.ts`).
 * On the web this page finishes the sign-in. On a phone the in-app browser usually
 * hands the session back first, so this just waits for it and moves on.
 */
export default function AuthCallbackScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [problem, setProblem] = useState<string | undefined>();

  useEffect(() => {
    let live = true;
    const go = () => router.replace(safeNext(next) as never);

    (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) return go();

      const url = Platform.OS === 'web' ? window.location.href : await Linking.getInitialURL();
      if (!url) return;
      const result = await finishSignInFromUrl(url);
      if (!live) return;
      if (result.ok) {
        await keepGoogleName();
        return go();
      }
      if (!result.canceled) setProblem(result.message);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (live && session) go();
    });
    return () => {
      live = false;
      sub.subscription.unsubscribe();
    };
  }, [next]);

  return (
    <DsScreen background={<Texture name="linen" flat style={StyleSheet.absoluteFill} />}>
      <Txt variant="heading" accessibilityRole="header">
        {problem ? 'That didn’t work' : 'Signing you in…'}
      </Txt>
      {problem ? (
        <>
          <Txt color="inkMuted">{problem}</Txt>
          <TextLink label="Back to log in" onPress={() => router.replace('/auth/login')} />
        </>
      ) : null}
    </DsScreen>
  );
}
