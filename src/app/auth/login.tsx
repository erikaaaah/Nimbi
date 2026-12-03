import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { TextLink } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Wordmark } from '@/components/ds/brand';
import { Button, Input } from '@/components/ds/controls';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** A1 · Log in. Nobody is signed in yet: every path opens the app. */
export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | undefined>();
  const enter = () => router.replace('/discover');
  const submit = () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || !password) return setError('Check your email and password.');
    enter();
  };
  return (
    <DsScreen background={<Texture name="linen" flat style={StyleSheet.absoluteFill} />}>
      <View style={styles.head}>
        <Wordmark />
        <Txt variant="heading" accessibilityRole="header">
          Welcome back
        </Txt>
      </View>
      <Button label="Continue with Apple" block onPress={enter} />
      <Button label="Continue with Google" block onPress={enter} />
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
      <Button label="Log in" block onPress={submit} />
      <TextLink center label="New here? Create an account" tone="ink" onPress={() => router.replace('/onboarding/create-account')} />
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[12], paddingTop: space[24] },
  center: { textAlign: 'center' },
});
