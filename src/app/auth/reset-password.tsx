import { router } from 'expo-router';
import { useState } from 'react';

import { TextLink } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { authMessage } from '@/lib/auth-errors';
import { supabase } from '@/lib/supabase';

/** A2 · Reset password: Supabase emails a 6-digit code to the address. */
export default function ResetPasswordScreen() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const address = email.trim();
  const ok = /^\S+@\S+\.\S+$/.test(address);

  const send = async () => {
    setProblem(undefined);
    setSending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(address);
    setSending(false);
    if (error) return setProblem(authMessage(error));
    router.push({ pathname: '/auth/check-email', params: { email: address } });
  };

  return (
    <DsScreen topBar={<TopBar title="Reset password" onBack={() => router.back()} />}>
      <Txt variant="heading" accessibilityRole="header">
        Reset your password
      </Txt>
      <Txt color="inkMuted">{"We'll email you a 6-digit code."}</Txt>
      <Input
        label="Email"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          setProblem(undefined);
        }}
        inputProps={{ keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email' }}
      />
      {problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {problem}
        </Txt>
      ) : null}
      <Button label={sending ? 'Sending…' : 'Send code'} block disabled={!ok || sending} onPress={send} />
      <TextLink center label="Back to log in" tone="ink" onPress={() => router.navigate('/auth/login')} />
    </DsScreen>
  );
}
