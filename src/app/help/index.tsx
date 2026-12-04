import { View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { InfoBox, ListRow, notYet } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** H1 · Help and safety: guidelines, reporting, blocking, and how to reach support. */
export default function HelpScreen() {
  return (
    <AppScreen title="Help and safety" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        Help and safety
      </Txt>
      <Txt color="inkMuted">Get help with an order, report someone, or read how we keep Hallola safe for families and makers.</Txt>
      <View>
        <ListRow label="Community guidelines" href="/help/guidelines" />
        <ListRow label="Report a problem with an order" href="/help/problem" />
        <ListRow label="Report or block someone" href="/help/report" />
        <ListRow label="Blocked makers" onPress={() => notYet('The blocked makers list')} />
      </View>
      <InfoBox
        title="Safety basics"
        lines={[
          'Pay and message inside Hallola. Your balance is held until you confirm a delivery.',
          'Meet in a public place for pickups and swaps.',
          'Your measurements only go to the maker you send a request to.',
          'Family profiles are managed by a parent’s account.',
        ]}
      />
      <Button label="Contact support" variant="secondary" block onPress={() => notYet('Contact support')} />
      <Txt variant="caption" color="inkMuted">
        We reply within one business day, in your Hallola inbox.
      </Txt>
    </AppScreen>
  );
}
