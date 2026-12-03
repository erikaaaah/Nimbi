import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Receipt, TextLink, Thumb } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** J3 · Delivered (Marisol's view): confirm it arrived to release the balance, or ask for a fix. */
export default function DeliveredScreen() {
  return (
    <AppScreen title="Delivered" tab="projects">
      <Tag kind="commission" label="Marisol's view" />
      <Txt variant="heading" accessibilityRole="header">
        The fairy wings have arrived
      </Txt>
      <Txt color="inkMuted">Rosa marked it delivered on Wed, Oct 29.</Txt>
      <View style={styles.row}>
        <Thumb label="Photo needed · Mia's finished wings, child size, on a hanger" height={160} dashed style={styles.flex} />
        <Thumb label="Photo needed · Wings packed for delivery" height={160} dashed style={styles.flex} />
      </View>
      <Receipt
        rows={[
          { label: 'Deposit paid', value: '$20' },
          { label: 'Balance due now', value: '$28', strong: true },
        ]}
      />
      <Txt variant="caption" color="inkMuted">
        {"The balance is released to Rosa when you confirm. If you don't, it releases automatically after 3 days."}
      </Txt>
      <Button label="Confirm it arrived · pay $28" block onPress={() => router.replace({ pathname: '/market/review', params: { with: 'rosa' } })} />
      <View style={styles.row}>
        <Button label="Ask for a fix" variant="secondary" block style={styles.flex} small onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'rosa' } })} />
        <Button label="Report a problem" variant="secondary" block style={styles.flex} small onPress={() => router.push('/account/help')} />
      </View>
      <TextLink center label="Add it to Mia's collection" tone="ink" href="/profile/saved" />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: space[12] },
});
