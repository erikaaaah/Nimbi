import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ChipChoice, toggle } from '@/components/app/blocks';
import { ChipGroup, ItemPhoto, SAMPLE_ITEM } from '@/components/app/item';
import { TagsField } from '@/components/app/tags-field';
import { Button, Chip } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';

/** O9d · Offer it for swap: what you'd take for it, or give it away, and handover. */
export default function SwapItemScreen() {
  const { what = SAMPLE_ITEM.title, photo } = useLocalSearchParams<{ what?: string; photo?: string }>();
  const [wants, setWants] = useState<string[]>(['Worbla', 'LED strips']);
  const [free, setFree] = useState(false);
  const [handover, setHandover] = useState(['Pickup']);
  return (
    <DsScreen topBar={<TopBar title="Offer for swap" onBack={() => router.back()} />}>
      <ItemPhoto uri={photo} height={180} />
      <Txt variant="headingSmall" accessibilityRole="header">
        {what}
      </Txt>
      {/* Giving it away and asking for something back don't mix: picking one clears the other. */}
      <TagsField
        label="What would you take?"
        value={wants}
        onChange={(v) => {
          setWants(v);
          if (v.length) setFree(false);
        }}
        suggestions={['Worbla', 'Resin', 'LED strips', 'Wig fiber', 'Open to offers']}
        placeholder="e.g. Fabric"
      />
      <ChipGroup label="Or give it away">
        <Chip
          label="Free to a good costume"
          selected={free}
          onPress={() => {
            setFree(!free);
            if (!free) setWants([]);
          }}
        />
      </ChipGroup>
      <ChipGroup label="Handover">
        <ChipChoice options={['Ship', 'Pickup']} value={handover} multi onChange={(o) => setHandover(toggle(handover, o))} />
      </ChipGroup>
      <Button
        label="Offer it for swap"
        block
        disabled={(!free && wants.length === 0) || handover.length === 0}
        onPress={() => router.navigate({ pathname: '/onboarding/profile', params: { added: '1' } })}
      />
    </DsScreen>
  );
}
