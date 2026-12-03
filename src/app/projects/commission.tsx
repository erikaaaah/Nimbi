import { router } from 'expo-router';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, FieldLabel, Panel, Receipt, Steps, TextLink } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** C5 · Commission in progress: where it's at, what's still owed, and the maker's latest update. */
export default function CommissionScreen() {
  return (
    <AppScreen title="Your commission" tab="projects">
      <Txt variant="heading" accessibilityRole="header">
        Fairy wings
      </Txt>
      <Txt color="inkMuted">With Rosa Diaz · ready Wed, Oct 29</Txt>

      <FieldLabel>Progress</FieldLabel>
      <Panel>
        <Steps
          steps={[
            { label: 'Deposit paid · $20', date: '✓', state: 'done' },
            { label: 'Materials bought', date: '✓', state: 'done' },
            { label: 'Try-on photo', date: 'Mon, Oct 27', state: 'current' },
            { label: 'Shipped', date: 'Wed, Oct 29', state: 'todo' },
          ]}
        />
      </Panel>
      <Receipt rows={[{ label: 'Balance $28', value: 'On delivery' }]} />

      <Panel>
        <Byline person="rosa" detail="Progress update · 2 hours ago" />
        <Txt>Wire frames are shaped and the fabric is on. The border gets painted tomorrow.</Txt>
      </Panel>

      <Button label="Message Rosa" variant="secondary" block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'rosa' } })} />
      <TextLink center label="Leave a review when it arrives" tone="ink" href="/projects/delivered" />
    </AppScreen>
  );
}
