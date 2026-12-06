import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ChipChoice, toggle } from '@/components/app/blocks';
import { ChipGroup, ItemPhoto, SAMPLE_ITEM } from '@/components/app/item';
import { Button, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';

/** O9c · Sell it: price (with what you'll get after the fee), condition and handover. */
export default function SellItemScreen() {
  const { what = SAMPLE_ITEM.title, photo } = useLocalSearchParams<{ what?: string; photo?: string }>();
  const [price, setPrice] = useState('$85');
  const [condition, setCondition] = useState('Like new');
  const [handover, setHandover] = useState(['Ship', 'Pickup']);
  const amount = Number(price.replace(/[^0-9.]/g, '')) || 0;
  return (
    <DsScreen topBar={<TopBar title="Sell it" onBack={() => router.back()} />}>
      <ItemPhoto uri={photo} height={180} />
      <Txt variant="headingSmall" accessibilityRole="header">
        {what}
      </Txt>
      <Input label="Price" value={price} onChangeText={setPrice} inputProps={{ keyboardType: 'decimal-pad' }} />
      <Txt color="inkMuted">{`You receive $${(amount * 0.92).toFixed(2)} after the 8% fee.`}</Txt>
      <ChipGroup label="Condition">
        <ChipChoice options={['New', 'Like new', 'Used']} value={condition} onChange={setCondition} />
      </ChipGroup>
      <ChipGroup label="Handover">
        <ChipChoice options={['Ship', 'Pickup']} value={handover} multi onChange={(o) => setHandover(toggle(handover, o))} />
      </ChipGroup>
      <Button
        label="List it for sale"
        block
        disabled={amount <= 0 || handover.length === 0}
        onPress={() => router.navigate({ pathname: '/onboarding/profile', params: { added: '1' } })}
      />
    </DsScreen>
  );
}
