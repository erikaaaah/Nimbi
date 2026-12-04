import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { CheckGroup, InfoBox } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

const REASONS = [
  'Spam or a scam',
  'Asking to pay or talk outside Hallola',
  'Rude, hateful or threatening',
  'Not appropriate around kids',
  'Something else',
];

/** H3 · Report or block: pick what's wrong and send a report, or block them. */
export default function ReportScreen() {
  const [reasons, setReasons] = useState<string[]>([]);
  const [more, setMore] = useState('');
  return (
    <AppScreen title="Report or block" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        Report or block
      </Txt>
      <Txt color="inkMuted">Tell us what’s going on. They won’t know you reported them.</Txt>
      <CheckGroup title="What’s wrong?" options={REASONS} value={reasons} onChange={setReasons} />
      <Input
        label="Tell us more (optional)"
        placeholder="What happened?"
        value={more}
        onChangeText={setMore}
        helper="Screenshots of the chat are attached automatically."
        multiline
      />
      <Button label="Send report" block onPress={() => router.push('/help/sent')} />
      <InfoBox title="Block" lines={['They can’t message you, see your profile or send you quotes. You can unblock them in Settings.']} />
      <Button label="Block" variant="secondary" block onPress={() => router.push('/help/blocked')} />
    </AppScreen>
  );
}
