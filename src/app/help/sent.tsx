import { router } from 'expo-router';

import { AppScreen } from '@/components/app/app-screen';
import { InfoBox, TextLink } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** H5 · Report sent: what happens next. Done goes back to Help and safety. */
export default function ReportSentScreen() {
  return (
    <AppScreen title="Report sent" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        Thanks, we’ve got it
      </Txt>
      <Txt color="inkMuted">Our team reviews every report within one business day.</Txt>
      <InfoBox
        title="What happens next"
        lines={[
          'We look at the messages, photos and order details.',
          'If something broke our rules, we act on it. That can mean a warning, a refund or a suspended account.',
          'We’ll message you in your Hallola inbox with what we decided.',
        ]}
      />
      <Button label="Done" block onPress={() => router.dismissTo('/help')} />
      <TextLink center label="Read the community guidelines" onPress={() => router.push('/help/guidelines')} />
    </AppScreen>
  );
}
