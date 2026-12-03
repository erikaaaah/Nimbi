import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** P5d · Deposit: how much up front, and when it's paid. */
export default function DepositScreen() {
  const [much, setMuch] = useState('40%');
  const [when, setWhen] = useState('When the buyer accepts');
  return (
    <AppScreen title="Deposit" tab="post">
      <Txt variant="heading" accessibilityRole="header">
        Deposit
      </Txt>
      <Txt color="inkMuted">
        {"Paid up front so you can buy materials. Hallola holds it, and it's released to you as work goes on."}
      </Txt>
      <FieldLabel>How much</FieldLabel>
      <ChipChoice options={['25%', '40%', '50%']} value={much} onChange={setMuch} />
      <FieldLabel>{"When it's paid"}</FieldLabel>
      <ChipChoice options={['When the buyer accepts', 'When work starts']} value={when} onChange={setWhen} />
      <Button label="Done" block onPress={() => router.back()} />
    </AppScreen>
  );
}
