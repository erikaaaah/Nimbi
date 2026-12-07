import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, ListRow, Panel } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { saveCommissions, useMyCommissions } from '@/lib/my-commissions';

/** The ranges a maker picks from. No typing: one tap per thing they make. */
export const PRICE_RANGES = ['$25–$75', '$75–$150', '$150–$300', '$300–$600', '$600+', 'Quote only'];

/**
 * P5p · Prices: a range for each thing you make (from What you make). Buyers see these before
 * they ask; your quote sets the final price.
 */
export default function PricesScreen() {
  const { ready, settings } = useMyCommissions();
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<string | null>(null);
  // Fill the form once from what's saved, during render rather than in an effect (one render, no flash).
  const [loaded, setLoaded] = useState(false);
  if (ready && !loaded) {
    setLoaded(true);
    setPrices(Object.fromEntries(settings.bands.map((b) => [b.name, b.price])));
  }

  const items = settings.makes;
  const done = async () => {
    await saveCommissions({ bands: items.filter((m) => prices[m]).map((m) => ({ name: m, price: prices[m] })) });
    router.back();
  };

  return (
    <AppScreen title="Prices">
      <Txt variant="headingSmall" accessibilityRole="header">
        Your prices
      </Txt>
      <Txt color="inkMuted">A rough range for each thing you make. Buyers see it before they ask; your quote sets the final price.</Txt>

      {!ready ? null : items.length ? (
        <View>
          {items.map((m) => (
            <ListRow key={m} label={m} value={prices[m] ?? 'Add a range'} onPress={() => setOpen(m)} />
          ))}
        </View>
      ) : (
        <Panel>
          <Txt color="inkMuted">Pick what you make first, then give each one a range here.</Txt>
          <Button label="Choose what you make" variant="secondary" onPress={() => router.replace('/create/what-you-make')} />
        </Panel>
      )}

      <Button label="Done" block onPress={done} />

      <Sheet visible={!!open} onClose={() => setOpen(null)} title={open ?? undefined} note="Roughly what you'd charge">
        <ChipChoice
          options={PRICE_RANGES}
          value={open ? (prices[open] ?? null) : null}
          onChange={(r) => {
            if (!open) return;
            setPrices({ ...prices, [open]: r });
            setOpen(null);
          }}
        />
      </Sheet>
    </AppScreen>
  );
}
