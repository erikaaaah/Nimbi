import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, Panel } from '@/components/app/blocks';
import { Button, Input, Switch } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { saveCommissions, useMyCommissions } from '@/lib/my-commissions';

/** P5t · Turnaround: how long you usually need, and rush orders. */
export default function TurnaroundScreen() {
  const { ready, settings } = useMyCommissions();
  const [usual, setUsual] = useState<string | null>(null);
  const [rush, setRush] = useState(false);
  const [fee, setFee] = useState('');
  useEffect(() => {
    if (!ready) return;
    setUsual(settings.turnaround);
    setRush(settings.rush);
    setFee(settings.rushFee);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AppScreen title="Turnaround">
      <Txt variant="heading" accessibilityRole="header">
        How long you usually need
      </Txt>
      <Txt color="inkMuted">Shown on your listings and used when buyers search by Needed by.</Txt>
      <FieldLabel>Usual turnaround</FieldLabel>
      <ChipChoice options={['1 week', '2–3 weeks', '4–6 weeks', 'Longer']} value={usual} onChange={setUsual} />
      <Panel>
        <Switch label="Take rush orders" value={rush} onValueChange={setRush} />
        {rush ? <Input label="Rush fee" placeholder="e.g. +20%" value={fee} onChangeText={setFee} /> : null}
      </Panel>
      <Button
        label="Done"
        block
        onPress={async () => {
          await saveCommissions({ turnaround: usual, rush, rushFee: fee });
          router.back();
        }}
      />
    </AppScreen>
  );
}
