import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ListingRow, Segmented, Thumb } from '@/components/app/blocks';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const RESULTS = [
  { id: 'foam-offcuts', tag: 'Swap', kind: 'forSale' as const, label: 'Materials', title: 'EVA foam offcuts, 10mm', meta: 'Dev Patel · 2 mi', fact: 'Pickup this week', href: '/market/listing/foam-offcuts' as const },
  { id: 'foam-clay', tag: 'For sale', kind: 'forSale' as const, label: 'Materials', title: 'Foam clay, 4 tubs', meta: 'Ana Lopez · 6 mi · unopened', fact: 'Ships in 1–2 days', price: '$22', href: '/market/listing/foam-clay' as const },
  { id: 'foam-armor', label: 'Armor', title: 'Foam armor commissions', meta: 'Sam Ortega', fact: 'Made in 2–3 weeks', price: '$120–$600', href: '/market/maker/sam' as const },
];

/** D4 · Results, as a list or on a map. */
export default function ResultsScreen() {
  const { q = 'foam' } = useLocalSearchParams<{ q?: string }>();
  const [view, setView] = useState<'list' | 'map'>('list');
  return (
    <AppScreen title={`"${q}" · 18`} tab="discover">
      <Segmented
        options={[
          { value: 'list', label: 'List' },
          { value: 'map', label: 'Map' },
        ]}
        value={view}
        onChange={setView}
      />
      {view === 'list' ? (
        RESULTS.map((r) => (
          <ListingRow
            key={r.id}
            imageLabel={r.label}
            tag={r.tag}
            title={r.title}
            meta={r.meta}
            fact={r.fact}
            price={r.price}
            href={r.href}
          />
        ))
      ) : (
        <View style={styles.map}>
          <Thumb label="Map · results within 10 miles" height={420} />
          <Txt variant="caption" color="inkMuted">
            Only neighborhoods show, never addresses.
          </Txt>
        </View>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  map: { gap: space[8] },
});
