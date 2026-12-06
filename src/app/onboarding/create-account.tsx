import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { TextLink, notYet } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Button, Check, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt, useInteraction } from '@/components/ds/theme';
import { hitTarget, space } from '@/constants/tokens';
import { signInWithApple, useAppleSignInAvailable } from '@/lib/apple-auth';
import { signInWithGoogle } from '@/lib/google-auth';
import { authMessage } from '@/lib/auth-errors';
import { supabase } from '@/lib/supabase';

type Errors = { name?: string; email?: string; password?: string; terms?: string };
type Values = { name: string; email: string; password: string; agreed: boolean };

/** Checks the form the way the helper text promises (Figma O2e). Returns an empty object when it's good to go. */
function check({ name, email, password, agreed }: Values): Errors {
  const errors: Errors = {};
  if (!name.trim()) errors.name = 'Add your name, so makers know who they’re talking to.';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter an email like name@example.com';
  if (password.length < 8) errors.password = 'Use at least 8 characters';
  if (!agreed) errors.terms = 'Agree to the terms to continue';
  return errors;
}

/**
 * O2 · Create account, with its states O2e (errors) and O2f–O2i (keyboard focus).
 * Apple or Google first, or name, email, password and the terms.
 * Creates the account in Supabase, which emails a 6-digit code, then goes on to verify it (O2b).
 */
export default function CreateAccountScreen() {
  const [values, setValues] = useState<Values>({ name: '', email: '', password: '', agreed: false });
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const appleAvailable = useAppleSignInAvailable();
  const apple = async () => {
    setProblem(undefined);
    const result = await signInWithApple();
    // Apple has already confirmed the email, so there's no code to enter: go straight on.
    if (result.ok) return router.replace('/onboarding/interests');
    if (!result.canceled) setProblem(result.message);
  };
  const google = async () => {
    setProblem(undefined);
    const result = await signInWithGoogle('/onboarding/interests');
    // Google has already confirmed the email too.
    if (result.ok) return router.replace('/onboarding/interests');
    if (!result.canceled) setProblem(result.message);
  };

  const submit = async () => {
    const found = check(values);
    setErrors(found);
    setTried(true);
    setProblem(undefined);
    if (Object.keys(found).length > 0) return;

    const email = values.email.trim();
    setSending(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: values.password,
      options: { data: { name: values.name.trim() } },
    });
    setSending(false);
    if (error) return setProblem(authMessage(error));
    // With "Confirm email" on, Supabase doesn't say an email is taken (so nobody can fish for
    // accounts); it returns a user with no identities instead.
    if (data.user && data.user.identities?.length === 0) {
      return setProblem('There’s already an account with this email. Log in instead.');
    }
    router.push({ pathname: '/onboarding/verify', params: { email } });
  };

  // After the first try, errors clear as soon as a field is fixed.
  const set = <K extends keyof Values>(field: K, value: Values[K]) => {
    const updated = { ...values, [field]: value };
    setValues(updated);
    if (tried) setErrors(check(updated));
  };

  return (
    <DsScreen
      background={<Texture name="linen" flat style={StyleSheet.absoluteFill} />}
      topBar={<TopBar title="Create account" onBack={() => router.back()} />}>
      <Txt variant="heading" accessibilityRole="header">
        Create your account
      </Txt>

      <View style={styles.stack}>
        {appleAvailable ? <Button label="Continue with Apple" block onPress={apple} /> : null}
        <Button label="Continue with Google" block onPress={google} />
      </View>

      <Txt variant="caption" color="inkMuted" style={styles.or}>
        or
      </Txt>

      <Input
        label="Name"
        placeholder="Marisol"
        value={values.name}
        onChangeText={(v) => set('name', v)}
        error={errors.name}
        inputProps={{ autoComplete: 'name', textContentType: 'name', autoCapitalize: 'words' }}
      />
      <Input
        label="Email"
        placeholder="name@example.com"
        value={values.email}
        onChangeText={(v) => set('email', v)}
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
        value={values.password}
        onChangeText={(v) => set('password', v)}
        helper="At least 8 characters"
        error={errors.password}
        inputProps={{
          secureTextEntry: true,
          autoComplete: 'new-password',
          textContentType: 'newPassword',
          autoCapitalize: 'none',
        }}
      />

      <View style={styles.terms}>
        <TermsRow agreed={values.agreed} error={!!errors.terms} onToggle={() => set('agreed', !values.agreed)} />
        {errors.terms ? (
          <Txt variant="caption" color="alert">
            {errors.terms}
          </Txt>
        ) : null}
      </View>

      <Txt variant="caption" color="inkMuted">
        {"You need to be 18 or older to create a Hallola account. Kids can join through a parent's account."}
      </Txt>

      {problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {problem}
        </Txt>
      ) : null}
      <Button label={sending ? 'Creating your account…' : 'Create account'} block disabled={sending} onPress={submit} />
      <TextLink center label="Already have an account? Log in" href="/auth/login" />
    </DsScreen>
  );
}

/** The terms checkbox: the whole row is the tap target, and keyboard focus rings the sewn button. */
function TermsRow({ agreed, error, onToggle }: { agreed: boolean; error: boolean; onToggle: () => void }) {
  const { handlers, focused } = useInteraction();
  return (
    <Pressable
      accessibilityRole="checkbox"
      aria-checked={agreed}
      aria-invalid={error}
      accessibilityLabel="I agree to the Terms and Privacy Policy"
      onPress={onToggle}
      {...handlers}
      style={styles.termsRow}>
      <Check on={agreed} error={error} focused={focused} />
      <Txt style={styles.flex}>I agree to the Terms and Privacy Policy</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stack: { gap: space[16] },
  or: { textAlign: 'center' },
  terms: { gap: space[8] },
  // The violet ring on the sewn button is the focus indicator, so the browser's own outline is off.
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    minHeight: hitTarget,
    paddingVertical: space[8],
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
