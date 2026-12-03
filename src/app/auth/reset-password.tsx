import { router } from 'expo-router';
import { useState } from 'react';

import { TextLink } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';

/** A2 · Reset password. */
export default function ResetPasswordScreen() {
  const [email, setEmail] = useState('');
  const ok = /^\S+@\S+\.\S+$/.test(email.trim());
  return (
    <DsScreen topBar={<TopBar title="Reset password" onBack={() => router.back()} />}>
      <Txt variant="heading" accessibilityRole="header">
        Reset your password
      </Txt>
      <Txt color="inkMuted">{"We'll email you a link. It works for 30 minutes."}</Txt>
      <Input label="Email" value={email} onChangeText={setEmail} inputProps={{ keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email' }} />
      <Button label="Send link" block disabled={!ok} onPress={() => router.push({ pathname: '/auth/check-email', params: { email: email.trim() } })} />
      <TextLink center label="Back to log in" tone="ink" onPress={() => router.navigate('/auth/login')} />
    </DsScreen>
  );
}
