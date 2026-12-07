import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, Panel, Receipt, SelectField, Thumb } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { listingById, money, people } from '@/data/hallola';

const SHIPPING = 8;

/** B1 · Checkout. Ship or pick up, where to, how to pay, and what it comes to. */
export default function CheckoutScreen() {
  const { id = 'velvet' } = useLocalSearchParams<{ id?: string }>();
  const l = listingById(id);
  const seller = people[l.seller].name;
  const first = seller.split(' ')[0];
  const [handover, setHandover] = useState<string | null>(null);
  const ship = !!handover?.startsWith('Ship');
  const price = l.price ?? 0;
  const total = price + (ship ? SHIPPING : 0);

  return (
    <AppScreen title="Checkout" tab="discover">
      <Txt variant="heading" accessibilityRole="header">
        Checkout
      </Txt>
      <Panel tone="outline" style={styles.item}>
        {l.image ? (
          <Image source={l.image} resizeMode="cover" style={styles.photo} accessibilityLabel={l.title} />
        ) : (
          <Thumb label={l.label} size={64} />
        )}
        <View style={styles.flex}>
          <Txt>{l.short}</Txt>
          <Txt color="inkMuted">
            {`from ${seller}`}
          </Txt>
        </View>
      </Panel>

      <FieldLabel>Handover</FieldLabel>
      <ChipChoice options={[`Ship · $${SHIPPING}`, 'Pickup in SF']} value={handover} onChange={setHandover} />

      {ship ? (
        <>
          <FieldLabel>Ship to</FieldLabel>
          <SelectField value="Sam Ortega · Oakland, CA 94601" onPress={() => router.push('/account/details')} />
          <Txt variant="caption" color="inkMuted">
            {`Only ${first} sees this, to ship your order.`}
          </Txt>
        </>
      ) : (
        <Txt variant="caption" color="inkMuted">
          {`${first} will message you a time and a public place to meet.`}
        </Txt>
      )}

      <FieldLabel>Pay with</FieldLabel>
      <SelectField value="Apple Pay" onPress={() => router.push('/account/payment')} />

      <Receipt
        rows={[
          { label: 'Item', value: money(price) },
          ...(ship ? [{ label: 'Shipping', value: money(SHIPPING) }] : []),
          { label: 'Total', value: money(total), strong: true },
        ]}
      />
      <Txt variant="caption" color="inkMuted">
        {`${first} is paid when you confirm it arrived. Protected if it doesn't.`}
      </Txt>
      <Button label={`Pay ${money(total)}`} block disabled={!handover} onPress={() => router.replace({ pathname: '/market/order-placed', params: { id: l.id } })} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  photo: { width: 64, height: 64, borderRadius: radius.medium },
});
