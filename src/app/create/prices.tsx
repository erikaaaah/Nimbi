import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { DashedButton } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** P5p · Prices: the ranges buyers see before they ask. */
export default function PricesScreen() {
  const [bands, setBands] = useState([
    { name: 'Small prop', price: '$120–$200' },
    { name: 'Armor piece', price: '$200–$400' },
    { name: 'Full suit', price: '$600+' },
    { name: 'Plan only', price: '$40' },
  ]);
  const set = (i: number, key: 'name' | 'price', v: string) => setBands(bands.map((b, j) => (j === i ? { ...b, [key]: v } : b)));
  return (
    <AppScreen title="Prices" tab="post">
      <Txt variant="headingSmall" accessibilityRole="header">
        Your price bands
      </Txt>
      <Txt color="inkMuted">Ranges buyers see before they ask. Your quote sets the final price.</Txt>
      {bands.map((b, i) => (
        <View key={i} style={styles.row}>
          <View style={styles.name}>
            <Input label="Band" value={b.name} onChangeText={(v) => set(i, 'name', v)} />
          </View>
          <View style={styles.flex}>
            <Input label="Price" value={b.price} onChangeText={(v) => set(i, 'price', v)} />
          </View>
        </View>
      ))}
      <DashedButton label="+ Add a price band" onPress={() => setBands([...bands, { name: '', price: '' }])} />
      <Button label="Done" block onPress={() => router.back()} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  name: { flex: 1.4 },
  row: { flexDirection: 'row', gap: space[12] },
});
