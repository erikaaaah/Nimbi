import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Texture } from '@/components/ds/art';
import { Button, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

type Errors = { name?: string; email?: string; password?: string };

/** Checks the form the way the helper text promises. Returns an empty object when it's good to go. */
function check(name: string, email: string, password: string): Errors {
  const errors: Errors = {};
  if (!name.trim()) errors.name = 'Add your name, so makers know who they’re talking to.';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Add an email we can send your code to.';
  if (password.length < 8 || !/\d/.test(password)) errors.password = 'Use at least 8 characters, with one number.';
  return errors;
}

/**
 * O2 · Create account. Apple or Google first, or name, email and password.
 * Accounts aren't created yet: every path goes on to the first question.
 */
export default function CreateAccountScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);

  const next = () => router.push({ pathname: '/onboarding/verify', params: email.trim() ? { email: email.trim() } : {} });

  const submit = () => {
    const found = check(name, email, password);
    setErrors(found);
    setTried(true);
    if (Object.keys(found).length === 0) next();
  };

  // After the first try, errors clear as soon as a field is fixed.
  const update = (setter: (v: string) => void, field: keyof Errors) => (v: string) => {
    setter(v);
    if (tried) {
      const values = { name, email, password, [field]: v };
      setErrors(check(values.name, values.email, values.password));
    }
  };

  return (
    <DsScreen
      background={<Texture name="linen" flat style={StyleSheet.absoluteFill} />}
      topBar={<TopBar title="Create account" onBack={() => router.back()} />}>
      <Txt variant="heading" accessibilityRole="header">
        Create your account
      </Txt>

      <View style={styles.stack}>
        <Button label="Continue with Apple" block onPress={next} />
        <Button label="Continue with Google" block onPress={next} />
      </View>

      <Txt variant="caption" color="inkMuted" style={styles.or}>
        or
      </Txt>

      <Input
        label="Name"
        placeholder="Sam Ortega"
        value={name}
        onChangeText={update(setName, 'name')}
        error={errors.name}
        inputProps={{ autoComplete: 'name', textContentType: 'name', autoCapitalize: 'words' }}
      />
      <Input
        label="Email"
        placeholder="sam@studio-ortega.com"
        value={email}
        onChangeText={update(setEmail, 'email')}
        error={errors.email}
        inputProps={{
          autoComplete: 'email',
          textContentType: 'emailAddress',
          keyboardType: 'email-address',
          autoCapitalize: 'none',
        }}
      />
      <Input
        label="Password"
        value={password}
        onChangeText={update(setPassword, 'password')}
        helper="At least 8 characters, with one number."
        error={errors.password}
        inputProps={{
          secureTextEntry: true,
          autoComplete: 'new-password',
          textContentType: 'newPassword',
          autoCapitalize: 'none',
          onSubmitEditing: submit,
        }}
      />

      <Button label="Continue" block onPress={submit} />

      <Txt variant="caption" color="inkMuted">
        By continuing you agree to the Terms and the Community guidelines.
      </Txt>

      <Pressable accessibilityRole="link" onPress={() => router.push('/auth/login')} hitSlop={8} style={styles.login}>
        <Txt variant="bodyStrong" style={styles.underline}>
          Already have an account? Log in
        </Txt>
      </Pressable>
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space[16] },
  or: { textAlign: 'center' },
  login: { alignSelf: 'center', paddingVertical: space[8] },
  underline: { textDecorationLine: 'underline' },
});
