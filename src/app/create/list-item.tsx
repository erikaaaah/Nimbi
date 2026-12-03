import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, toggle } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius } from '@/constants/tokens';

const FEE = 0.08;

/** P3 · List an item: sell, swap or either; photos, details, price and how it gets to them. */
export default function ListItemScreen() {
  const { c } = useTheme();
  const [how, setHow] = useState('Sell');
  const [photos, setPhotos] = useState(0);
  const [title, setTitle] = useState('Worbla, 2 sheets, 50×37 cm');
  const [category, setCategory] = useState('Materials');
  const [condition, setCondition] = useState('Like new');
  const [price, setPrice] = useState('$40');
  const [handover, setHandover] = useState(['Ship', 'Pickup']);
  const [ready, setReady] = useState<string | null>(null);

  const selling = how !== 'Swap';
  const amount = Number(price.replace(/[^0-9.]/g, '')) || 0;
  const youGet = (amount * (1 - FEE)).toFixed(2);

  return (
    <AppScreen title="List an item" tab="post">
      <FieldLabel>How</FieldLabel>
      <ChipChoice options={['Sell', 'Swap', 'Sell or swap']} value={how} onChange={setHow} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={photos ? `${photos} photos added. Add another` : 'Add photos'}
        onPress={() => setPhotos(photos + 1)}
        style={[styles.photos, { backgroundColor: c.subtle }]}>
        <Txt color="inkMuted">{photos ? `${photos} photo${photos > 1 ? 's' : ''} · + Add another` : '+ Add photos'}</Txt>
      </Pressable>
      <Input label="Title" value={title} onChangeText={setTitle} />
      <FieldLabel>Category</FieldLabel>
      <ChipChoice options={['Materials', 'Finished costume', 'Props', 'Wigs', 'Patterns']} value={category} onChange={setCategory} />
      <FieldLabel>Condition</FieldLabel>
      <ChipChoice options={['New', 'Like new', 'Used']} value={condition} onChange={setCondition} />
      {selling ? (
        <>
          <Input label="Price" value={price} onChangeText={setPrice} inputProps={{ keyboardType: 'decimal-pad' }} />
          <Txt variant="caption" color="inkMuted">
            {`Suggested from similar listings: $35–$45. You receive $${youGet} after the 8% fee.`}
          </Txt>
        </>
      ) : null}
      <FieldLabel>Handover</FieldLabel>
      <ChipChoice options={['Ship', 'Pickup']} value={handover} multi onChange={(o) => setHandover(toggle(handover, o))} />
      <FieldLabel>Ready to send</FieldLabel>
      <ChipChoice options={['Ships in 1–2 days', '3–5 days', '1–2 weeks', 'Pickup only', 'Made to order']} value={ready} onChange={setReady} />
      <Txt variant="caption" color="inkMuted">
        Shown on your listing, and used when buyers search by Needed by.
      </Txt>
      <Button
        label="List it"
        block
        disabled={!title.trim() || (selling && amount <= 0) || handover.length === 0}
        onPress={() => router.replace({ pathname: '/create/posted', params: { kind: 'listing' } })}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  photos: { height: 160, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
});
