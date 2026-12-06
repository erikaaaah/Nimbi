import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Receipt, StitchedCard } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { listingById, people } from '@/data/hallola';

/**
 * B2 · Order placed: a stitched card on satin (a celebration) with when it ships, when it
 * arrives, and when the seller gets paid. Then Message and Back to the Market.
 */
export default function OrderPlacedScreen() {
  const { id = 'velvet' } = useLocalSearchParams<{ id?: string }>();
  const l = listingById(id);
  const first = people[l.seller].name.split(' ')[0];
  return (
    <AppScreen title="Order" tab="discover" background={<Texture name="satin" flat style={StyleSheet.absoluteFill} />}>
      <StitchedCard>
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
      </StitchedCard>
      <Button label={`Message ${first}`} variant="secondary" block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${l.seller}` } })} />
      <Button label="Back to the Market" variant="link" onPress={() => router.navigate('/market')} style={styles.center} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  center: { alignSelf: 'center' },
});
