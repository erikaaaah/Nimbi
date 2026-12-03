import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, Receipt, TextLink, Thumb } from '@/components/app/blocks';
import { Button, OptionCard } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** DT3 · Quote from the draft: the split you designed, or Rosa makes all of it. */
export default function DraftQuoteScreen() {
  const [split, setSplit] = useState(true);
  return (
    <AppScreen title="Rosa's quote" tab="projects">
      <Byline person="rosa" detail="Quote for the fairy wings, as you designed them" />
      <Thumb label="Photo needed · Final wing sketch" height={200} dashed />

      <OptionCard
        title="Split · Rosa makes some, you make some"
        description="$200 · $80 deposit today · ready Wed, Oct 29"
        selected={split}
        onPress={() => setSplit(true)}
      />
      {split ? (
        <Receipt
          rows={[
            { label: 'Wings and fitting (1.5 hrs)', value: '$150' },
            { label: 'Tip sheet for the skirt', value: '$25' },
            { label: 'Materials', value: '$60' },
            { label: 'Design session credit', value: '−$25' },
            { label: 'Total', value: '$200', strong: true },
            { label: 'Deposit today', value: '$80' },
            { label: 'Ready', value: 'Wed, Oct 29' },
          ]}
        />
      ) : null}
      <OptionCard title="Or Rosa makes all of it" description="$225 after credit" selected={!split} onPress={() => setSplit(false)} />

      <Txt variant="caption" color="inkMuted">
        Rosa is credited for the design and the wings on the project page.
      </Txt>
      <Button
        label={split ? 'Accept and pay $80 deposit' : 'Accept and pay the deposit'}
        block
        onPress={() => router.replace('/projects/commission')}
      />
      <TextLink center label="Change the split" tone="ink" onPress={() => router.back()} />
    </AppScreen>
  );
}
