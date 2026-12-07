import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, DashedButton, FieldLabel, Panel, Receipt } from '@/components/app/blocks';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const FEE = 0.08;
const num = (s: string) => Number(s.replace(/[^0-9.]/g, '')) || 0;
const usd = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** K4 · Write a quote (Rosa's view). Totals and the 8% fee update as you type. */
export default function WriteQuoteScreen() {
  const [hours, setHours] = useState('1.5');
  const [rate, setRate] = useState('$15 / hr');
  const [materials, setMaterials] = useState('$25');
  const [rush, setRush] = useState('$0');
  const [deposit, setDeposit] = useState('$20');
  const [ready, setReady] = useState('Wed, Oct 29');
  const [fit, setFit] = useState<string | null>(null);
  const [note, setNote] = useState(
    "I'll make the wings. You sew the skirt: two layers of lavender tulle on an elastic waist. Tip sheet coming with the quote.",
  );
  const [sketch, setSketch] = useState(false);

  const total = num(hours) * num(rate) + num(materials) + num(rush);
  const fee = total * FEE;

  return (
    <AppScreen title="Quote" tab="projects">
      <Tag kind="commission" label="Rosa's view" />
      <Panel>
        <Txt>{'Marisol answered: "Yes please, she\'ll be on stairs and crossing streets. Mesh is perfect."'}</Txt>
      </Panel>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Input label="Hours" value={hours} onChangeText={setHours} inputProps={{ keyboardType: 'decimal-pad' }} />
        </View>
        <View style={styles.flex}>
          <Input label="Your rate" value={rate} onChangeText={setRate} />
        </View>
      </View>
      <Input label="Materials" value={materials} onChangeText={setMaterials} inputProps={{ keyboardType: 'decimal-pad' }} />
      <Input label="Rush fee (optional)" value={rush} onChangeText={setRush} inputProps={{ keyboardType: 'decimal-pad' }} />
      <Receipt
        rows={[
          { label: 'Total to Marisol', value: usd(total), strong: true },
          { label: 'Hallola fee (8%)', value: `−${usd(fee)}`, muted: true },
          { label: 'You receive', value: usd(total - fee), strong: true },
        ]}
      />
      <Input label="Deposit" value={deposit} onChangeText={setDeposit} inputProps={{ keyboardType: 'decimal-pad' }} />
      <Input label="Ready by" value={ready} onChangeText={setReady} />
      <FieldLabel>How it will fit</FieldLabel>
      <ChipChoice options={['From measurements', 'Try-on photo', 'In-person fitting']} value={fit} onChange={setFit} />
      <Input label="Note to Marisol" value={note} onChangeText={setNote} multiline />
      {sketch ? <Txt variant="caption">✓ Sketch attached</Txt> : <DashedButton label="+ Add a sketch" onPress={() => setSketch(true)} />}
      <Button label="Send quote" block disabled={total <= 0} onPress={() => router.replace('/requests/active')} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: space[12] },
});
