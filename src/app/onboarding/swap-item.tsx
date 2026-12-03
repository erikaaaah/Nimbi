import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ChipChoice, FieldLabel, ListingRow, toggle } from '@/components/app/blocks';
import { Button, Switch } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';

const WANTS = ['Materials', 'Tools', 'Paint', 'Wig supplies', 'Fabric', 'Anything'];

/** O9d · Offer it for swap: what you'd take for it, or give it away, and handover. */
export default function SwapItemScreen() {
  const { what = 'Fox mask, painted and weathered' } = useLocalSearchParams<{ what?: string }>();
  const [wants, setWants] = useState<string[]>(['Materials']);
  const [free, setFree] = useState(false);
  const [handover, setHandover] = useState(['Pickup']);
  return (
    <DsScreen topBar={<TopBar title="Offer for swap" onBack={() => router.back()} />}>
      <ListingRow imageLabel="Mask" title={what} meta="Your collection" />
      {free ? null : (
        <>
          <FieldLabel>What would you take?</FieldLabel>
          <ChipChoice options={WANTS} value={wants} multi onChange={(o) => setWants(toggle(wants, o))} />
        </>
      )}
      <Switch label="Or give it away" value={free} onValueChange={setFree} />
      <FieldLabel>Handover</FieldLabel>
      <ChipChoice options={['Pickup', 'Ship']} value={handover} multi onChange={(o) => setHandover(toggle(handover, o))} />
      <Button
        label="Offer it for swap"
        block
        disabled={(!free && wants.length === 0) || handover.length === 0}
        onPress={() => router.navigate({ pathname: '/onboarding/profile', params: { added: '1' } })}
      />
    </DsScreen>
  );
}
