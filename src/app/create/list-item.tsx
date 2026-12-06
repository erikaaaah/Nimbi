import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, toggle } from '@/components/app/blocks';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { Button, Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';

const FEE = 0.08;

/** P3 · List an item: sell, swap or either; photos, details, price and how it gets to them. */
export default function ListItemScreen() {
  const { c } = useTheme();
  const [how, setHow] = useState('Sell');
  const [photos, setPhotos] = useState<string[]>([]);
  const picker = usePhotoPicker({ title: 'Add photos', multiple: true, onPicked: (more) => setPhotos((p) => [...p, ...more]) });
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [condition, setCondition] = useState<string | null>(null);
  const [price, setPrice] = useState('');
  const [handover, setHandover] = useState<string[]>([]);
  const [ready, setReady] = useState<string | null>(null);

  const selling = how !== 'Swap';
  const amount = Number(price.replace(/[^0-9.]/g, '')) || 0;
  const youGet = (amount * (1 - FEE)).toFixed(2);

  return (
    <AppScreen title="List an item">
      <FieldLabel>How</FieldLabel>
      <ChipChoice options={['Sell', 'Swap', 'Sell or swap']} value={how} onChange={setHow} />
      {photos.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
          {photos.map((uri, i) => (
            <Image key={uri} source={{ uri }} style={styles.thumb} accessibilityLabel={`Photo ${i + 1}`} />
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add another photo"
            onPress={picker.open}
            style={[styles.thumb, styles.center, { backgroundColor: c.subtle }]}>
            <Txt color="inkMuted">+ Add</Txt>
          </Pressable>
        </ScrollView>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add photos"
          onPress={picker.open}
          style={[styles.photos, styles.center, { backgroundColor: c.subtle }]}>
          <Txt color="inkMuted">+ Add photos</Txt>
        </Pressable>
      )}
      {picker.ui}
      <Input label="Title" placeholder="e.g. Worbla, 2 sheets, 50×37 cm" value={title} onChangeText={setTitle} />
      <FieldLabel>Category</FieldLabel>
      <ChipChoice options={['Materials & supplies', 'Tools & equipment', 'Costume pieces', 'Apparel & accessories', 'Finished costume', 'Props', 'Wigs', 'Patterns']} value={category} onChange={setCategory} />
      <FieldLabel>Condition</FieldLabel>
      <ChipChoice options={['New', 'Like new', 'Used']} value={condition} onChange={setCondition} />
      {selling ? (
        <>
          <Input label="Price" placeholder="e.g. $40" value={price} onChangeText={setPrice} inputProps={{ keyboardType: 'decimal-pad' }} />
          <Txt variant="caption" color="inkMuted">
            {amount > 0 ? `You receive $${youGet} after the 8% fee.` : 'Hallola keeps 8% when it sells.'}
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
  photos: { height: 160, borderRadius: radius.medium },
  center: { alignItems: 'center', justifyContent: 'center' },
  strip: { gap: space[8] },
  thumb: { width: 120, height: 160, borderRadius: radius.medium },
});
