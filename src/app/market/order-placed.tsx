import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Receipt } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Button } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { listingById, people } from '@/data/hallola';

/**
 * B2 · Order placed: a stitched card on satin (a celebration) with when it ships, when it
 * arrives, and when the seller gets paid. Then Message and Back to the Market.
 */
export default function OrderPlacedScreen() {
  const { c } = useTheme();
  const { id = 'velvet' } = useLocalSearchParams<{ id?: string }>();
  const l = listingById(id);
  const first = people[l.seller].name.split(' ')[0];
  return (
    <AppScreen
      title="Order"
      tab="discover"
      background={<Texture name="satin" flat style={StyleSheet.absoluteFill} />}>
      <View style={[styles.card, { backgroundColor: c.surface }]}>
        <View pointerEvents="none" style={[styles.stitch, { borderColor: c.selected }]} />
        <Txt variant="heading" accessibilityRole="header">
          Order placed
        </Txt>
        <Txt color="inkMuted">{`${first} ships within 2 days. We'll tell you when it's on its way.`}</Txt>
        <Receipt
          boxed={false}
          rows={[
            { label: 'Paid', value: '✓' },
            { label: `${first} ships it`, value: 'Wed' },
            { label: 'Arrives', value: 'Fri–Sat' },
            { label: `Confirm it arrived, ${first} gets paid`, value: 'Then' },
          ]}
        />
      </View>
      <Button label={`Message ${first}`} variant="secondary" block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${l.seller}` } })} />
      <Button label="Back to the Market" variant="link" onPress={() => router.navigate('/market')} style={styles.center} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: space[8], borderRadius: 16, padding: space[24], gap: space[16], overflow: 'hidden' },
  stitch: { position: 'absolute', top: 6, left: 6, right: 6, bottom: 6, borderWidth: 1.2, borderStyle: 'dashed', borderRadius: 8 },
  center: { alignSelf: 'center' },
});
