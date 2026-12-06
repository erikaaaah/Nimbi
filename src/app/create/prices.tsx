import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { DashedButton } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { saveCommissions, useMyCommissions, type PriceBand } from '@/lib/my-commissions';

/** P5p · Prices: the ranges buyers see before they ask. */
export default function PricesScreen() {
  const { ready, settings } = useMyCommissions();
  // One empty band to start; add more as you need them.
  const [bands, setBands] = useState<PriceBand[]>([{ name: '', price: '' }]);
  useEffect(() => {
    if (ready && settings.bands.length) setBands(settings.bands);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (i: number, key: 'name' | 'price', v: string) => setBands(bands.map((b, j) => (j === i ? { ...b, [key]: v } : b)));
  return (
    <AppScreen title="Prices">
      <Txt variant="headingSmall" accessibilityRole="header">
        Your price bands
      </Txt>
      <Txt color="inkMuted">Ranges buyers see before they ask. Your quote sets the final price.</Txt>
      {bands.map((b, i) => (
        <View key={i} style={styles.row}>
          <View style={styles.name}>
            <Input label="Band" placeholder="e.g. Small prop" value={b.name} onChangeText={(v) => set(i, 'name', v)} />
          </View>
          <View style={styles.flex}>
            <Input label="Price" placeholder="e.g. $120–$200" value={b.price} onChangeText={(v) => set(i, 'price', v)} />
          </View>
        </View>
      ))}
      <DashedButton label="+ Add a price band" onPress={() => setBands([...bands, { name: '', price: '' }])} />
      <Button
        label="Done"
        block
        onPress={async () => {
          await saveCommissions({ bands: bands.filter((b) => b.name.trim() || b.price.trim()) });
          router.back();
        }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  name: { flex: 1.4 },
  row: { flexDirection: 'row', gap: space[12] },
});
