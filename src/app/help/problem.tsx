import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { CheckGroup, Panel, Receipt, TextLink } from '@/components/app/blocks';
import { Button, Input, Note } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

const PROBLEMS = [
  'It arrived damaged',
  'It doesn’t fit the measurements I sent',
  'It’s not what we agreed',
  'It never arrived',
  'Something else',
];

/** H4 · Report a problem with an order (Marisol's fairy wings from Rosa). The balance stays on hold. */
export default function ProblemScreen() {
  const [problems, setProblems] = useState<string[]>(['It arrived damaged']);
  const [details, setDetails] = useState('One wing strap tore off when we unpacked it.');
  return (
    <AppScreen title="Report a problem" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        Report a problem
      </Txt>
      <Txt color="inkMuted">Something not right with the fairy wings? Tell us and we’ll hold the payment while we sort it out.</Txt>
      <Panel tone="outline">
        <Receipt
          boxed={false}
          rows={[
            { label: 'Order', value: 'Green fairy wings' },
            { label: 'Maker', value: 'Rosa Diaz' },
            { label: 'Balance on hold', value: '$28' },
          ]}
        />
      </Panel>
      <CheckGroup title="What happened?" options={PROBLEMS} value={problems} onChange={setProblems} />
      <Input
        label="Describe the problem"
        value={details}
        onChangeText={setDetails}
        helper="Add photos if you can. It helps us sort it out faster."
        multiline
      />
      <Note>Your balance won’t release automatically while we look into this.</Note>
      <Button label="Send report" block onPress={() => router.push('/help/sent')} />
      <TextLink center label="Ask Rosa for a fix instead" onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'rosa' } })} />
    </AppScreen>
  );
}
