import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { saveCommissions, useMyCommissions } from '@/lib/my-commissions';

/** P5d · Deposit: how much up front, and when it's paid. */
export default function DepositScreen() {
  const { ready, settings } = useMyCommissions();
  const [much, setMuch] = useState<string | null>(null);
  const [when, setWhen] = useState<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    setMuch(settings.deposit);
    setWhen(settings.depositWhen);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AppScreen title="Deposit">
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
      <Button
        label="Done"
        block
        onPress={async () => {
          await saveCommissions({ deposit: much, depositWhen: when });
          router.back();
        }}
      />
    </AppScreen>
  );
}
