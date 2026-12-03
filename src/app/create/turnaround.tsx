import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, Panel } from '@/components/app/blocks';
import { Button, Input, Switch } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** P5t · Turnaround: how long you usually need, and rush orders. */
export default function TurnaroundScreen() {
  const [usual, setUsual] = useState('2–3 weeks');
  const [rush, setRush] = useState(true);
  const [fee, setFee] = useState('+20%');
  return (
    <AppScreen title="Turnaround" tab="post">
      <Txt variant="heading" accessibilityRole="header">
        How long you usually need
      </Txt>
      <Txt color="inkMuted">Shown on your listings and used when buyers search by Needed by.</Txt>
      <FieldLabel>Usual turnaround</FieldLabel>
      <ChipChoice options={['1 week', '2–3 weeks', '4–6 weeks', 'Longer']} value={usual} onChange={setUsual} />
      <Panel>
        <Switch label="Take rush orders" value={rush} onValueChange={setRush} />
        {rush ? <Input label="Rush fee" value={fee} onChangeText={setFee} /> : null}
      </Panel>
      <Button label="Done" block onPress={() => router.back()} />
    </AppScreen>
  );
}
