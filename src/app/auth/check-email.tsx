import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { TextLink } from '@/components/app/blocks';
import { CODE_LENGTH, CodeInput } from '@/components/app/code-input';
import { Button } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { authMessage } from '@/lib/auth-errors';
import { supabase } from '@/lib/supabase';

/** Supabase sends at most one email a minute to the same address. */
const WAIT = 60;

/** A3 · Check your email: enter the reset code, which signs you in so you can set a new password. */
export default function CheckEmailScreen() {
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
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'recovery' });
    setChecking(false);
    if (error) return setProblem(authMessage(error));
    router.replace('/auth/new-password');
  };

  const resend = async () => {
    setProblem(undefined);
    setWait(WAIT);
    setNotice(undefined);
    setResending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    setResending(false);
    if (error) return setProblem(authMessage(error));
    setCode('');
    setNotice(`We sent a new code to ${email}.`);
  };

  return (
    <DsScreen topBar={<TopBar title="Reset password" onBack={() => router.back()} />}>
      <Txt variant="heading" accessibilityRole="header">
        Check your email
      </Txt>
      <Txt color="inkMuted">{`If there's a Hallola account for ${email || 'that email'}, we sent it a 6-digit code.`}</Txt>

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

      <Button label={checking ? 'Checking…' : 'Continue'} block disabled={code.length < CODE_LENGTH || checking || !email} onPress={verify} />
      <Button label="Open email app" variant="secondary" block onPress={() => Linking.openURL('mailto:')} />
      <View style={styles.links}>
        {/* Greyed out while the minute runs down, so it doesn't look broken when tapped. */}
        <TextLink
          center
          label={resending ? 'Sending…' : wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}
          tone={wait > 0 || resending ? 'inkMuted' : 'accentPressed'}
          underline={wait <= 0 && !resending}
          onPress={() => (wait > 0 || resending || !email ? undefined : resend())}
        />
        <TextLink center label="Back to log in" tone="ink" onPress={() => router.navigate('/auth/login')} />
      </View>
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  links: { gap: space[32], paddingTop: space[8] },
});
