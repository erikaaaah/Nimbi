import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, Panel, Receipt, SelectField, Thumb } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { deals } from '@/data/conversations';
import { listingById, money, people } from '@/data/hallola';

const SHIPPING = 8;

/** B1 · Checkout. Ship or pick up, where to, how to pay, and what it comes to. */
export default function CheckoutScreen() {
  const { id = 'velvet', deal: dealId } = useLocalSearchParams<{ id?: string; deal?: string }>();
  // A price agreed in a chat (the maker's checkout link), or a Market listing.
  const deal = dealId ? deals[dealId] : undefined;
  const listing = listingById(id);
  const l = deal
    ? { title: deal.title, short: deal.short, image: deal.image, label: deal.title, seller: deal.seller, price: deal.price }
    : listing;
  const seller = people[l.seller].name;
  const first = seller.split(' ')[0];
  // A deal from a chat ships: you agreed it with the maker, who already said when.
  const [handover, setHandover] = useState<string | null>(deal ? `Ship · $${SHIPPING}` : null);
  const ship = !!handover?.startsWith('Ship');
  const price = l.price ?? 0;
  // A price agreed in a chat already includes shipping: you pay what you agreed.
  const shipping = ship && !deal ? SHIPPING : 0;
  const total = price + shipping;
  const [paying, setPaying] = useState(false);
  const done = () => router.replace({ pathname: '/market/order-placed', params: deal ? { deal: deal.id } : { id: listing.id } });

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

      {deal ? null : (
        <>
          <FieldLabel>Handover</FieldLabel>
          <ChipChoice options={[`Ship · $${SHIPPING}`, 'Pickup in SF']} value={handover} onChange={setHandover} />
        </>
      )}

      {ship ? (
        <>
          <FieldLabel>Ship to</FieldLabel>
          <SelectField value="Erika Hallquist · Oceanside, CA 92058" onPress={() => router.push('/account/details')} />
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
          ...(ship ? [{ label: 'Shipping', value: deal ? 'Included' : money(shipping) }] : []),
          { label: 'Total', value: money(total), strong: true },
        ]}
      />
      <Txt variant="caption" color="inkMuted">
        {`${first} is paid when you confirm it arrived. Protected if it doesn't.`}
      </Txt>
      <Button label={`Pay ${money(total)}`} block disabled={!handover} onPress={() => setPaying(true)} />
      <ApplePaySheet visible={paying} to={`Hallola · ${first}`} item={l.title} total={money(total)} onClose={() => setPaying(false)} onPaid={done} />
    </AppScreen>
  );
}

/**
 * A pretend Apple Pay sheet for the demo: no card, no charge. Pay shows a spinner, then Done, then
 * moves on to Order placed.
 */
function ApplePaySheet({ visible, to, item, total, onClose, onPaid }: { visible: boolean; to: string; item: string; total: string; onClose: () => void; onPaid: () => void }) {
  const { c } = useTheme();
  const [step, setStep] = useState<'ready' | 'paying' | 'done'>('ready');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const pay = () => {
    setStep('paying');
    timers.current.push(setTimeout(() => setStep('done'), 1200));
    timers.current.push(setTimeout(onPaid, 2200));
  };
  return (
    <Sheet visible={visible} onClose={step === 'ready' ? onClose : () => undefined} title="Apple Pay" note="Demo only: nothing is charged.">
      <Receipt
        rows={[
          { label: 'Pay', value: to },
          { label: 'For', value: item },
          { label: 'Card', value: 'Demo card' },
          { label: 'Total', value: total, strong: true },
        ]}
      />
      {step === 'ready' ? (
        <Button label={`Pay ${total} with Apple Pay`} block onPress={pay} />
      ) : (
        <View style={styles.status} accessibilityLiveRegion="polite">
          {step === 'paying' ? <ActivityIndicator color={c.ink} /> : <Txt variant="heading">✓</Txt>}
          <Txt variant="bodyStrong">{step === 'paying' ? 'Paying…' : 'Done'}</Txt>
        </View>
      )}
      {step === 'ready' ? <Button label="Cancel" variant="link" onPress={onClose} style={styles.center} /> : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  status: { alignItems: 'center', gap: space[8], paddingVertical: space[12] },
  center: { alignSelf: 'center' },
  flex: { flex: 1, gap: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  photo: { width: 64, height: 64, borderRadius: radius.medium },
});
