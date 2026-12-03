import { router, useLocalSearchParams } from 'expo-router';
import { Linking } from 'react-native';

import { Done, TextLink, notYet } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';

/** A3 · Check your email. Until email is wired up, the prototype link opens A4 directly. */
export default function CheckEmailScreen() {
  const { email = 'marisol.m@email.com' } = useLocalSearchParams<{ email?: string }>();
  return (
    <DsScreen topBar={<TopBar title="Reset password" onBack={() => router.back()} />}>
      <Done title="Check your email" body={`We sent a reset link to ${email}. It works for 30 minutes.`} />
      <Button label="Open email app" block onPress={() => Linking.openURL('mailto:')} />
      <Txt variant="caption" color="inkMuted">
        Prototype: tap below to follow the link.
      </Txt>
      <Button label="Follow the reset link" variant="secondary" block onPress={() => router.push('/auth/new-password')} />
      <TextLink center label="Resend link" underline={false} onPress={() => notYet('Resending the link')} />
      <TextLink center label="Back to log in" tone="ink" onPress={() => router.navigate('/auth/login')} />
    </DsScreen>
  );
}
