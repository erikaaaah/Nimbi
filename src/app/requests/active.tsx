import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, Panel, Receipt, Steps, TextLink } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** K5 · Active project (Rosa's view): progress, what's owed, and post updates or ship. */
export default function ActiveProjectScreen() {
  const [shipped, setShipped] = useState(false);
  return (
    <AppScreen title="Fairy wings" tab="projects">
      <Tag kind="commission" label="Rosa's view" />
      <Txt variant="bodyStrong">For Marisol M. · wearer: Mia</Txt>
      <Txt color="inkMuted">Deposit paid $20 · ready Wed, Oct 29</Txt>
      <FieldLabel>Progress</FieldLabel>
      <Panel>
        <Steps
          steps={[
            { label: 'Quote accepted', date: 'Oct 23', state: 'done' },
            { label: 'Materials bought', date: 'Oct 24', state: 'done' },
            { label: 'Try-on photo', date: 'Mon, Oct 27', state: shipped ? 'done' : 'current' },
            { label: 'Ship', date: 'Wed, Oct 29', state: shipped ? 'done' : 'todo' },
          ]}
        />
      </Panel>
      <Receipt rows={[{ label: 'Balance $28', value: 'On delivery' }]} />
      <Button label="Post an update" block onPress={() => router.push('/requests/update')} />
      <Button label={shipped ? 'Shipped' : 'Mark as shipped'} variant="secondary" block disabled={shipped} onPress={() => setShipped(true)} />
      <TextLink center label="Message Marisol" tone="ink" onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'marisol' } })} />
    </AppScreen>
  );
}
