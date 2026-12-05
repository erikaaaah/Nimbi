import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, FieldLabel, Panel, Quote, Thumb } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** S2 · Swap offer received (Dev's view): what Sam offers, for what, and accept, counter or decline. */
export default function SwapOfferScreen() {
  return (
    <AppScreen title="Swap offer" tab="discover">
      <Tag kind="commission" label="Dev's view" />
      <Txt variant="heading" accessibilityRole="header">
        Sam wants to swap
      </Txt>

      <FieldLabel>Sam offers</FieldLabel>
      <Item label="Paint" title="Acrylic paint set, 12 colors" detail="Half used" />
      <FieldLabel>For your</FieldLabel>
      <Item label="Materials" title="EVA foam offcuts, 10mm" detail="About 2 sq ft" />
      <Quote text="Happy to meet at the Fruitvale BART on Saturday." />

      <Byline person="sam" detail="Props · Oakland · 4.7 ★ (9)" />
      <Button label="Accept swap" block onPress={() => router.replace('/market/swap/agreed')} />
      <View style={styles.row}>
        <Button label="Counter" variant="secondary" block style={styles.flex} small onPress={() => router.push('/market/swap/propose')} />
        <Button label="Decline" variant="secondary" block style={styles.flex} small onPress={() => router.back()} />
      </View>
    </AppScreen>
  );
}

function Item({ label, title, detail }: { label: string; title: string; detail: string }) {
  return (
    <Panel style={styles.item}>
      <Thumb label={label} size={56} />
      <View style={styles.flex}>
        <Txt>{title}</Txt>
        <Txt variant="caption" color="inkMuted">
          {detail}
        </Txt>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: space[12] },
  item: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
});
