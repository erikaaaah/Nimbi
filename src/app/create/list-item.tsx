import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, toggle } from '@/components/app/blocks';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { StitchDivider } from '@/components/app/stitch';
import { Button, Input } from '@/components/ds/controls';
import { SewingPin } from '@/components/ds/sewing-pin';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { SHOP_CATEGORIES } from '@/data/hallola';

const FEE = 0.08;

/**
 * P3 · List an item (Figma P3s, studio): sell, swap or either. Three sections divided by
 * stitches (what it is, price, getting it to them), the first photo pinned to the board,
 * and a live preview of the Market card. Fields and chips stay straight and on plain Paper.
 */
export default function ListItemScreen() {
  const { c } = useTheme();
  const [how, setHow] = useState<string | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const picker = usePhotoPicker({ title: 'Add photos', multiple: true, onPicked: (more) => setPhotos((p) => [...p, ...more]) });
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [condition, setCondition] = useState<string | null>(null);
  const [price, setPrice] = useState('');
  const [handover, setHandover] = useState<string[]>([]);
  const [ready, setReady] = useState<string | null>(null);

  const selling = how === 'Sell' || how === 'Sell or swap';
  const amount = Number(price.replace(/[^0-9.]/g, '')) || 0;
  const youGet = (amount * (1 - FEE)).toFixed(2);

  return (
    <AppScreen title="List an item">
      <Txt variant="label" color="inkMuted" accessibilityRole="header">
        What it is
      </Txt>
      <FieldLabel>How</FieldLabel>
      <ChipChoice options={['Sell', 'Swap', 'Sell or swap']} value={how} onChange={setHow} />
      {photos.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
          {photos.map((uri, i) => (
            <View key={uri} style={i === 0 ? styles.pinned : undefined}>
              <Image
                source={{ uri }}
                style={[styles.thumb, i === 0 && [styles.print, { borderColor: c.surface, shadowColor: c.ink }]]}
                accessibilityLabel={`Photo ${i + 1}`}
              />
              {/* The screen's one pin, across the first photo's edge. */}
              {i === 0 ? <SewingPin size={84} angle={183} style={styles.pin} /> : null}
            </View>
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel="Add another photo" onPress={picker.open} style={[styles.thumb, styles.center, { backgroundColor: c.subtle }]}>
            <View style={[styles.seam, { borderColor: c.selected }]} />
            <Txt variant="bodyStrong" color="inkMuted">
              + Add
            </Txt>
          </Pressable>
        </ScrollView>
      ) : (
        <View>
          <Pressable accessibilityRole="button" accessibilityLabel="Add photos" onPress={picker.open} style={[styles.photos, styles.center, { backgroundColor: c.subtle }]}>
            <View style={[styles.seam, { borderColor: c.selected }]} />
            <Txt color="inkMuted">+ Add photos</Txt>
          </Pressable>
          {/* The empty photo box is pinned to the board until the first photo takes the pin. */}
          <SewingPin size={64} angle={0} style={styles.pinEmpty} />
        </View>
      )}
      {picker.ui}
      <Input label="Title" placeholder="e.g. Worbla, 2 sheets, 50×37 cm" value={title} onChangeText={setTitle} />
      <FieldLabel>Category</FieldLabel>
      <ChipChoice options={SHOP_CATEGORIES.map((k) => k.name)} value={category} onChange={setCategory} />
      <FieldLabel>Condition</FieldLabel>
      <ChipChoice options={['New', 'Like new', 'Used']} value={condition} onChange={setCondition} />
      {selling ? (
        <>
          <StitchDivider />
          <Txt variant="label" color="inkMuted" accessibilityRole="header">
            Price
          </Txt>
          <Input label="Price" hideLabel placeholder="e.g. $40" value={price} onChangeText={setPrice} inputProps={{ keyboardType: 'decimal-pad' }} />
          <Txt variant="caption" color="inkMuted">
            {amount > 0 ? `You receive $${youGet} after the 8% fee.` : 'Hallola keeps 8% when it sells.'}
          </Txt>
        </>
      ) : null}
      <StitchDivider />
      <Txt variant="label" color="inkMuted" accessibilityRole="header">
        Getting it to them
      </Txt>
      <FieldLabel>Handover</FieldLabel>
      <ChipChoice options={['Ship', 'Pickup']} value={handover} multi onChange={(o) => setHandover(toggle(handover, o))} />
      <FieldLabel>Ready to send</FieldLabel>
      <ChipChoice options={['Ships in 1–2 days', '3–5 days', '1–2 weeks', 'Pickup only', 'Made to order']} value={ready} onChange={setReady} />
      <Txt variant="caption" color="inkMuted">
        Shown on your listing, and used when buyers search by Needed by.
      </Txt>
      <StitchDivider />
      <Txt variant="label" color="inkMuted" accessibilityRole="header">
        How it will look on the Market
      </Txt>
      {/* Updates as you type: the first photo, title, details and price. */}
      <View style={[styles.preview, { backgroundColor: c.surface, shadowColor: c.ink }]}>
        <View style={[styles.previewSeam, { borderColor: c.selected }]} />
        {photos[0] ? (
          <Image source={{ uri: photos[0] }} style={styles.previewThumb} accessibilityLabel="Your first photo" />
        ) : (
          <View style={[styles.previewThumb, { backgroundColor: c.subtle }]} />
        )}
        <View style={styles.flex}>
          <Txt variant="bodyStrong" color={title.trim() ? 'ink' : 'inkMuted'}>
            {title.trim() || 'Your title'}
          </Txt>
          <Txt variant="caption" color="inkMuted">
            {[condition, handover.length ? handover.join(' or ') : null, ready].filter(Boolean).join(' · ') || 'Condition · handover'}
          </Txt>
        </View>
        <Txt variant="bodyStrong">{how === 'Swap' ? 'Swap' : amount > 0 ? `$${amount % 1 ? amount.toFixed(2) : amount}` : '$—'}</Txt>
      </View>
      <Button
        label="List it"
        block
        disabled={!how || !title.trim() || (selling && amount <= 0) || handover.length === 0}
        onPress={() => router.replace({ pathname: '/create/posted', params: { kind: 'listing' } })}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  photos: { height: 160, borderRadius: radius.medium },
  center: { alignItems: 'center', justifyContent: 'center' },
  // Room for the pin's head to sit off the first photo's left edge.
  strip: { gap: space[12], paddingLeft: 14, paddingTop: 8, paddingBottom: 6 },
  thumb: { width: 120, height: 150, borderRadius: radius.medium },
  // The first photo: a print pinned to the board, a little off-straight.
  pinned: { transform: [{ rotate: '-1.5deg' }] },
  print: { borderWidth: 4, shadowOpacity: 0.14, shadowRadius: 0, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  pin: { position: 'absolute', top: 2, left: -22, zIndex: 2 },
  pinEmpty: { position: 'absolute', top: -26, left: 18, zIndex: 2 },
  seam: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderRadius: radius.medium - 4, borderWidth: 1.5, borderStyle: 'dashed' },
  preview: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[16], borderRadius: radius.large, shadowOpacity: 0.12, shadowRadius: 0, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  previewSeam: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderRadius: radius.large - 4, borderWidth: 1.25, borderStyle: 'dashed', opacity: 0.8 },
  previewThumb: { width: 64, height: 64, borderRadius: radius.medium },
});
