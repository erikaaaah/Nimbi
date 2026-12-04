import { router } from 'expo-router';

import { AppScreen } from '@/components/app/app-screen';
import { TextLink } from '@/components/app/blocks';
import { Button, Note } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** H6 · Blocked: what blocking does, back to messages, report them too, or undo. */
export default function BlockedScreen() {
  return (
    <AppScreen title="Blocked" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        Blocked
      </Txt>
      <Txt color="inkMuted">They can’t message you, see your profile or send you quotes. They won’t be told.</Txt>
      <Note>Open deals with them still finish as agreed, so your payment stays protected.</Note>
      <Button label="Back to messages" block onPress={() => router.navigate('/inbox')} />
      <Button label="Also report them" variant="secondary" block onPress={() => router.push('/help/report')} />
      <TextLink center label="Undo" onPress={() => router.back()} />
    </AppScreen>
  );
}
