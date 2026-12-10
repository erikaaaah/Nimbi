import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, DashedButton, FieldLabel, Panel, Receipt, TextLink } from '@/components/app/blocks';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { saveSentQuote } from '@/lib/sent-quotes';

const FEE = 0.08;
const SKETCH = 96;
const num = (s: string) => Number(s.replace(/[^0-9.]/g, '')) || 0;
const usd = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** Who the quote is for, and what the form starts with. */
const BUYERS = {
  // Figma K4: Rosa quoting Marisol's fairy wings for Mia.
  marisol: {
    name: 'Marisol',
    view: "Rosa's view",
    context: 'Marisol answered: "Yes please, she\'ll be on stairs and crossing streets. Mesh is perfect."',
    hours: '1.5',
    rate: '$15 / hr',
    materials: '$25',
    deposit: '$20',
    ready: 'Wed, Oct 29',
    note: "I'll make the wings. You sew the skirt: two layers of lavender tulle on an elastic waist. Tip sheet coming with the quote.",
  },
  // Domino's stand-in commission (signed-in accounts). The maker fills in the numbers.
  domino: {
    name: 'Domino',
    view: null,
    context: 'Domino asked for: Vigilante armor pieces / Mask / Escrima sticks. Needed by Fri, Oct 30 · budget $150–$250.',
    hours: '',
    rate: '',
    materials: '',
    deposit: '',
    ready: 'Fri, Oct 30',
    note: '',
  },
};

/** K4 · Write a quote. Totals and the 8% fee update as you type. `?for=domino` quotes Domino's request. */
export default function WriteQuoteScreen() {
  const { for: forWho } = useLocalSearchParams<{ for?: string }>();
  const b = forWho === 'domino' ? BUYERS.domino : BUYERS.marisol;
  const { c } = useTheme();
  const [hours, setHours] = useState(b.hours);
  const [rate, setRate] = useState(b.rate);
  const [materials, setMaterials] = useState(b.materials);
  const [rush, setRush] = useState('$0');
  const [deposit, setDeposit] = useState(b.deposit);
  const [ready, setReady] = useState(b.ready);
  const [fit, setFit] = useState<string | null>(null);
  const [note, setNote] = useState(b.note);
  // Sketches to send with the quote: picked from the camera or the photo library.
  const [sketches, setSketches] = useState<string[]>([]);
  const picker = usePhotoPicker({ title: 'Add a sketch', multiple: true, onPicked: (more) => setSketches((s) => [...s, ...more]) });

  const total = num(hours) * num(rate) + num(materials) + num(rush);
  const fee = total * FEE;

  // Marisol's quote goes on to K7 (Figma). Domino's is saved on this phone and opens Domino's
  // conversation, where it shows as sent.
  const send = async () => {
    if (forWho !== 'domino') return router.replace('/requests/active');
    await saveSentQuote('domino', {
      total: usd(total),
      deposit: num(deposit) ? usd(num(deposit)) : '',
      ready,
      fit,
      note: note.trim(),
      sketches,
      sentAt: new Date().toISOString(),
    });
    router.dismissTo({ pathname: '/inbox/[id]', params: { id: 'domino' } });
  };

  return (
    <AppScreen title="Quote" tab="projects">
      {b.view ? <Tag kind="commission" label={b.view} /> : null}
      <Panel tone="note">
        <Txt>{b.context}</Txt>
      </Panel>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Input label="Hours" value={hours} onChangeText={setHours} placeholder="0" inputProps={{ keyboardType: 'decimal-pad' }} />
        </View>
        <View style={styles.flex}>
          <Input label="Your rate" value={rate} onChangeText={setRate} placeholder="$ / hr" />
        </View>
      </View>
      <Input label="Materials" value={materials} onChangeText={setMaterials} placeholder="$0" inputProps={{ keyboardType: 'decimal-pad' }} />
      <Input label="Rush fee (optional)" value={rush} onChangeText={setRush} inputProps={{ keyboardType: 'decimal-pad' }} />
      <Receipt
        rows={[
          { label: `Total to ${b.name}`, value: usd(total), strong: true },
          { label: 'Hallola fee (8%)', value: `−${usd(fee)}`, muted: true },
          { label: 'You receive', value: usd(total - fee), strong: true },
        ]}
      />
      <Input label="Deposit" value={deposit} onChangeText={setDeposit} placeholder="$0" inputProps={{ keyboardType: 'decimal-pad' }} />
      <Input label="Ready by" value={ready} onChangeText={setReady} />
      <FieldLabel>How it will fit</FieldLabel>
      <ChipChoice options={['From measurements', 'Try-on photo', 'In-person fitting']} value={fit} onChange={setFit} />
      <Input
        label={`Note to ${b.name}`}
        value={note}
        onChangeText={setNote}
        placeholder={`What you'll make, and anything ${b.name} should know`}
        multiline
      />
      {sketches.length ? (
        <View style={styles.sketches}>
          {sketches.map((uri, i) => (
            <View key={uri} style={styles.sketch}>
              <View style={[styles.sketchBox, { borderColor: c.border, backgroundColor: c.subtle }]}>
                <Image source={{ uri }} style={styles.fill} resizeMode="cover" accessibilityLabel={`Sketch ${i + 1}`} />
              </View>
              <TextLink label="Remove" underline={false} tone="inkMuted" onPress={() => setSketches((s) => s.filter((u) => u !== uri))} />
            </View>
          ))}
        </View>
      ) : null}
      <DashedButton label={sketches.length ? '+ Add another sketch' : '+ Add a sketch'} onPress={picker.open} />
      {picker.ui}
      <Button label="Send quote" block disabled={total <= 0} onPress={send} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fill: { width: '100%', height: '100%' },
  row: { flexDirection: 'row', gap: space[12] },
  sketches: { flexDirection: 'row', flexWrap: 'wrap', gap: space[12] },
  sketch: { width: SKETCH, gap: space[4], alignItems: 'center' },
  sketchBox: { width: SKETCH, height: SKETCH, borderRadius: radius.medium, borderWidth: borderWidth.default, overflow: 'hidden' },
});
