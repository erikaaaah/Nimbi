import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, ListingRow, Thumb } from '@/components/app/blocks';
import { ListingItem, MakerCard } from '@/components/app/market';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { listings, makerById } from '@/data/hallola';

const WORK = ['Pet costume', 'Wings', 'Mask', 'Wig', 'Mask', 'Costume'];

/** SV1 · Saved (work), and SV1b · Saved · Tutorials. Private to you. */
export default function SavedScreen() {
  const [tab, setTab] = useState('Work · 6');
  return (
    <AppScreen title="Saved" tab="profile">
      <ChipChoice options={['Work · 6', 'Listings · 4', 'Makers · 2', 'Tutorials · 1']} value={tab} onChange={setTab} />
      {tab.startsWith('Work') ? (
        <View style={styles.grid}>
          {WORK.map((w, i) => (
            <View key={i} style={styles.cell}>
              <Thumb label={w} height={140} />
            </View>
          ))}
        </View>
      ) : null}
      {tab.startsWith('Listings') ? listings.slice(0, 4).map((l) => <ListingItem key={l.id} listing={l} />) : null}
      {tab.startsWith('Makers') ? (
        <>
          <MakerCard maker={makerById('rosa')} />
          <MakerCard maker={makerById('dani')} />
        </>
      ) : null}
      {tab.startsWith('Tutorials') ? (
        <ListingRow imageLabel="Wig" title="Spiky anime wig, from a flat lace-front" meta="Dani Sato · Video · 12 min · beginner" href="/projects/tutorial" />
      ) : null}
      <Txt variant="caption" color="inkMuted">
        {"Saved work is private. Makers don't see who saved it."}
      </Txt>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  cell: { width: '48.5%' },
});
