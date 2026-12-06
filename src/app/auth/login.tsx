import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { TextLink, notYet } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Wordmark } from '@/components/ds/brand';
import { Button, Input } from '@/components/ds/controls';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { signInWithApple, useAppleSignInAvailable } from '@/lib/apple-auth';
import { signInWithGoogle } from '@/lib/google-auth';
import { authMessage } from '@/lib/auth-errors';
import { supabase } from '@/lib/supabase';

/** A1 · Log in with Apple (iPhone), Google, or email and password, through Supabase. */
export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [checking, setChecking] = useState(false);
  const appleAvailable = useAppleSignInAvailable();
  const apple = async () => {
    setError(undefined);
    const result = await signInWithApple();
    if (result.ok) return router.replace('/discover');
    if (!result.canceled) setError(result.message);
  };
  const google = async () => {
    setError(undefined);
    const result = await signInWithGoogle('/discover');
    if (result.ok) return router.replace('/discover');
    if (!result.canceled) setError(result.message);
  };
  const submit = async () => {
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address) || !password) return setError('Check your email and password.');
    setChecking(true);
    const { error: failed } = await supabase.auth.signInWithPassword({ email: address, password });
    if (failed?.code === 'email_not_confirmed') {
      // They signed up but never entered the code: send a fresh one and finish verifying.
      await supabase.auth.resend({ type: 'signup', email: address });
      setChecking(false);
      return router.push({ pathname: '/onboarding/verify', params: { email: address } });
    }
    setChecking(false);
    if (failed) return setError(authMessage(failed));
    router.replace('/discover');
  };
  return (
    <DsScreen background={<Texture name="linen" flat style={StyleSheet.absoluteFill} />}>
      <View style={styles.head}>
        <Wordmark />
        <Txt variant="heading" accessibilityRole="header">
          Welcome back
        </Txt>
      </View>
      {appleAvailable ? <Button label="Continue with Apple" block onPress={apple} /> : null}
      <Button label="Continue with Google" block onPress={google} />
      <Txt variant="caption" color="inkMuted" style={styles.center}>
        or
      </Txt>
      <Input
        label="Email"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          setError(undefined);
        }}
        inputProps={{ keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email', textContentType: 'emailAddress' }}
      />
      <Input
        label="Password"
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          setError(undefined);
        }}
        error={error}
        inputProps={{ secureTextEntry: true, autoComplete: 'current-password', textContentType: 'password', onSubmitEditing: submit }}
      />
      <TextLink label="Forgot password?" underline={false} href="/auth/reset-password" />
      <Button label={checking ? 'Logging in…' : 'Log in'} block disabled={checking} onPress={submit} />
      <TextLink center label="New here? Create an account" tone="ink" onPress={() => router.replace('/onboarding/create-account')} />
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[12], paddingTop: space[24] },
  center: { textAlign: 'center' },
});
