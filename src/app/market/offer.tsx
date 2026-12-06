import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, Panel } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { listingById, people } from '@/data/hallola';

/** B3 · Make an offer: suggested amounts first, a custom one if you want, and an optional note. */
export default function OfferScreen() {
  const { id = 'velvet' } = useLocalSearchParams<{ id?: string }>();
  const l = listingById(id);
  const first = people[l.seller].name.split(' ')[0];
  const price = l.price ?? 0;
  const [amount, setAmount] = useState<string | null>('$38');
  const [custom, setCustom] = useState('');
  const [note, setNote] = useState('Would you do $38 if I pick up Saturday?');

  const value = amount === 'Custom' ? Number(custom.replace(/[^0-9.]/g, '')) : Number((amount ?? '').replace('$', ''));
  const tooLow = value > 0 && value < price * 0.6;
  const ready = value > 0 && !tooLow;

  return (
    <AppScreen title="Offer" tab="discover">
      <Txt variant="heading" accessibilityRole="header">
        Make an offer
      </Txt>
      <Txt color="inkMuted">{`${first} is asking $${price}.`}</Txt>

      <FieldLabel>Your offer</FieldLabel>
      <ChipChoice options={['$35', '$38', '$40', 'Custom']} value={amount} onChange={setAmount} />
      {amount === 'Custom' ? (
        <Input
          label="Amount"
          placeholder="$"
          value={custom}
          onChangeText={setCustom}
          error={tooLow ? `Offers below 60% of the price ($${Math.ceil(price * 0.6)}) aren't sent.` : undefined}
          inputProps={{ keyboardType: 'decimal-pad' }}
        />
      ) : null}

      <Input label="Add a note (optional)" value={note} onChangeText={setNote} multiline />
      {/* Figma B3: the rules in a cream note, since they decide whether the offer goes. */}
      <Panel tone="note">
        <Txt variant="caption">{`If ${first} accepts, you have 24 hours to pay. Offers below 60% of the price aren't sent.`}</Txt>
      </Panel>
      <Button
        label="Send offer"
        block
        disabled={!ready}
        onPress={() => router.replace({ pathname: '/inbox/[id]', params: { id: `offer-${l.seller}` } })}
      />
    </AppScreen>
  );
}
