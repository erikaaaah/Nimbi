import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { TextLink } from '@/components/app/blocks';
import { CODE_LENGTH, CodeInput } from '@/components/app/code-input';
import { Texture } from '@/components/ds/art';
import { Button } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { authMessage } from '@/lib/auth-errors';
import { supabase } from '@/lib/supabase';

/** Supabase sends at most one email a minute to the same address. */
const WAIT = 60;

/** O2b · Verify your email: the 6-digit code Supabase emailed, with resend after a short wait. */
export default function VerifyScreen() {
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(WAIT);
  const [checking, setChecking] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const verify = async () => {
    setProblem(undefined);
    setNotice(undefined);
    setChecking(true);
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
    setChecking(false);
    if (error) return setProblem(authMessage(error));
    // Verified and signed in: on to the first onboarding question.
    router.replace('/onboarding/interests');
  };

  const resend = async () => {
    setProblem(undefined);
    setWait(WAIT);
    setNotice(undefined);
    setResending(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    setResending(false);
    if (error) return setProblem(authMessage(error));
    setCode('');
    setNotice(`We sent a new code to ${email}.`);
  };

  return (
    <DsScreen
      background={<Texture name="linen" flat style={StyleSheet.absoluteFill} />}
      topBar={<TopBar title="Verify email" onBack={() => router.back()} />}>
      <Txt variant="heading" accessibilityRole="header">
        Check your email
      </Txt>
      <Txt color="inkMuted">{`We sent a 6-digit code to ${email || 'your email'}.`}</Txt>

      <CodeInput
        value={code}
        onChange={(t) => {
          setCode(t);
          setProblem(undefined);
        }}
        error={!!problem}
      />

      {problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {problem}
        </Txt>
      ) : notice ? (
        <Txt variant="caption" color="inkMuted" accessibilityLiveRegion="polite">
          {notice}
        </Txt>
      ) : null}

      <Button
        label={checking ? 'Checking…' : 'Verify'}
        block
        disabled={code.length < CODE_LENGTH || checking || !email}
        onPress={verify}
      />
      <View style={styles.links}>
        {/* Greyed out while the minute runs down, so it doesn't look broken when tapped. */}
        <TextLink
          center
          label={resending ? 'Sending…' : wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}
          tone={wait > 0 || resending ? 'inkMuted' : 'accentPressed'}
          underline={wait <= 0 && !resending}
          onPress={() => (wait > 0 || resending || !email ? undefined : resend())}
        />
        <TextLink center label="Change email" onPress={() => router.back()} />
      </View>
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  links: { gap: space[32], paddingTop: space[8] },
});
