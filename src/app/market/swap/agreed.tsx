import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChoiceCard, Done, Panel, Receipt, TextLink, Thumb } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

const PLACE = 'Fruitvale BART, east entrance';
const ADDRESS = '3401 E 12th St, Oakland, CA';
const q = encodeURIComponent(`${PLACE}, ${ADDRESS}`);
const MAPS = [
  { label: 'Open in Apple Maps', url: `https://maps.apple.com/?q=${q}` },
  { label: 'Open in Google Maps', url: `https://www.google.com/maps/search/?api=1&query=${q}` },
  { label: 'Open in Waze', url: `https://waze.com/ul?q=${q}` },
];

/** S3 · Swap agreed, and S3b · Get directions. */
export default function SwapAgreedScreen() {
  const [directions, setDirections] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <AppScreen title="Swap agreed" tab="discover">
      <Done title="Swap agreed" body="Paint set for foam offcuts, with Dev Patel." />
      <Receipt
        rows={[
          { label: 'Where', value: PLACE },
          { label: 'When', value: 'Sat, Nov 7 · 11:00' },
        ]}
      />
      <Thumb label="Map · Fruitvale BART" height={160} />
      <Button label="Get directions" variant="secondary" block onPress={() => setDirections(true)} />
      <Panel tone="note">
        <Txt variant="caption">Meet somewhere public. Keep your personal address private.</Txt>
      </Panel>
      <Button label="We've swapped" block onPress={() => router.replace({ pathname: '/market/review', params: { with: 'dev' } })} />
      <TextLink center label="Message Dev" onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'dev' } })} />

      <Sheet visible={directions} onClose={() => setDirections(false)} title={PLACE} note={ADDRESS}>
        {MAPS.map((m) => (
          <ChoiceCard key={m.label} title={m.label} onPress={() => Linking.openURL(m.url)} />
        ))}
        <ChoiceCard
          title={copied ? 'Address copied' : 'Copy address'}
          onPress={async () => {
            await Clipboard.setStringAsync(ADDRESS);
            setCopied(true);
          }}
        />
        <TextLink center label="Cancel" tone="ink" onPress={() => setDirections(false)} />
      </Sheet>
    </AppScreen>
  );
}
