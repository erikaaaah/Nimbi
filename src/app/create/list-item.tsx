import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, SelectField, Thumb, toggle } from '@/components/app/blocks';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { Sheet } from '@/components/app/sheet';
import { SEAM_TINT, SeamPanel } from '@/components/app/stitch';
import { Texture } from '@/components/ds/art';
import { Button, Input } from '@/components/ds/controls';
import { SewingPin } from '@/components/ds/sewing-pin';
import { Txt, useTheme } from '@/components/ds/theme';
import { font, radius, space } from '@/constants/tokens';
import { SHOP_CATEGORIES } from '@/data/hallola';

const FEE = 0.08;

/** What families can filter out for kids. General is shown to everyone. */
const CONTENT = [
  { name: 'General', detail: 'Fine for everyone' },
  { name: 'Spooky', detail: 'Skulls, ghosts, creepy masks' },
  { name: 'Gory or graphic', detail: 'Fake blood, wounds, special effects' },
  { name: 'Revealing', detail: 'Corsets, bodysuits, low cuts' },
] as const;

/**
 * P3 · List an item: sell, swap or either. Built like Share work: what it is on pale linen, then
 * the hand-stitched seam into oatmeal linen for price and handover. One pin: on the empty photo
 * box, then on the first photo. Starts blank. Fields and chips stay clean.
 */
/** The small, quiet field labels from the P3 mockup, so the chips and fields lead. */
function Label({ children }: { children: string }) {
  return (
    <Txt variant="caption" color="inkMuted" style={styles.label}>
      {children}
    </Txt>
  );
}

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
  const [content, setContent] = useState<string>('General');
  const [contentOpen, setContentOpen] = useState(false);

  // Price shows until they pick Swap, so the screen reads as a sale by default.
  const selling = how !== 'Swap';
  const amount = Number(price.replace(/[^0-9.]/g, '')) || 0;
  const youGet = (amount * (1 - FEE)).toFixed(2);

  return (
    <AppScreen title="List an item" background={<Texture name="linenPale" flat tint={SEAM_TINT.top} style={StyleSheet.absoluteFill} />}>
      <Label>How</Label>
      <ChipChoice options={['Sell', 'Swap', 'Sell or swap']} value={how} onChange={setHow} />
      <View style={styles.photos}>
        {photos.map((uri, i) => (
          <View key={uri}>
            <Thumb image={{ uri }} label={`Photo ${i + 1} you added`} size={96} />
            {/* The first photo is pinned to the board. */}
            {i === 0 ? <SewingPin size={60} angle={0} style={styles.pinSmall} /> : null}
          </View>
        ))}
        {photos.length < 10 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={photos.length === 0 ? 'Add photos' : 'Add more photos'}
            onPress={picker.open}
            style={[styles.add, { backgroundColor: c.subtle }, photos.length === 0 && styles.addWide]}>
            <Txt variant="bodyStrong" color="inkMuted">
              {photos.length === 0 ? '+ Add photos' : '+ Add'}
            </Txt>
            {/* Before any photos, the empty box carries the screen's one pin, level along its top edge. */}
            {photos.length === 0 ? <SewingPin size={72} angle={0} style={styles.pin} /> : null}
          </Pressable>
        ) : null}
      </View>
      {picker.ui}
      <Label>Title</Label>
      <Input label="Title" hideLabel value={title} onChangeText={setTitle} />
      <Label>Category</Label>
      <ChipChoice options={SHOP_CATEGORIES.map((k) => k.name)} value={category} onChange={setCategory} />
      <Label>Condition</Label>
      <ChipChoice options={['New', 'Like new', 'Used']} value={condition} onChange={setCondition} />
      {/* Two fabrics, as on Share work: what it is above, selling it below, sewn together by the seam. */}
      <SeamPanel>
        <Txt variant="bodyStrong" accessibilityRole="header">
          {selling ? 'Price and handover' : 'Handover'}
        </Txt>
        {selling ? (
          <>
            <Input label="Price" hideLabel placeholder="e.g. $40" value={price} onChangeText={setPrice} inputProps={{ keyboardType: 'decimal-pad' }} />
            <Txt variant="caption" color="inkMuted">
              {amount > 0 ? `You receive $${youGet} after the 8% fee.` : 'Hallola keeps 8% when it sells.'}
            </Txt>
          </>
        ) : null}
        <Label>Handover</Label>
        <ChipChoice options={['Ship', 'Pickup']} value={handover} multi onChange={(o) => setHandover(toggle(handover, o))} />
        <Label>Ready to send</Label>
        <ChipChoice options={['Ships in 1–2 days', '3–5 days', '1–2 weeks', 'Pickup only', 'Made to order']} value={ready} onChange={setReady} />
        <Txt variant="caption" color="inkMuted">
          Shown on your listing, and used when buyers search by Needed by.
        </Txt>
        <Label>Content</Label>
        <SelectField value={content} onPress={() => setContentOpen(true)} />
        <Txt variant="caption" color="inkMuted">
          Helps families choose what kids see. Spooky, Gory or graphic, and Revealing posts are hidden from kids whose parents filter them.
        </Txt>
        <Button
          label="List it"
          block
          disabled={!how || !title.trim() || (selling && amount <= 0) || handover.length === 0}
          onPress={() => router.replace({ pathname: '/create/posted', params: { kind: 'listing' } })}
        />
      </SeamPanel>
      <Sheet visible={contentOpen} onClose={() => setContentOpen(false)} title="Content">
        {CONTENT.map((o) => (
          <Pressable
            key={o.name}
            accessibilityRole="radio"
            accessibilityLabel={`${o.name}. ${o.detail}`}
            accessibilityState={{ checked: content === o.name }}
            onPress={() => {
              setContent(o.name);
              setContentOpen(false);
            }}
            style={[styles.option, { borderColor: c.border }]}>
            <View style={styles.flex}>
              <Txt variant="bodyStrong">{o.name}</Txt>
              <Txt variant="caption" color="inkMuted">
                {o.detail}
              </Txt>
            </View>
            {content === o.name ? <Txt variant="bodyStrong">✓</Txt> : null}
          </Pressable>
        ))}
      </Sheet>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  pin: { position: 'absolute', top: -2, right: space[12] },
  pinSmall: { position: 'absolute', top: -6, right: -4 },
  add: { width: 96, height: 96, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center', padding: space[8] },
  addWide: { width: '100%', height: 180 },
  option: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingVertical: space[12], borderBottomWidth: StyleSheet.hairlineWidth },
  flex: { flex: 1 },
  label: { fontFamily: font.textSemiBold, fontSize: 12, lineHeight: 16, marginBottom: -space[8] },
});
