import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, FieldLabel, ListingRow, Thumb } from '@/components/app/blocks';
import { Button, Tag, type TagKind } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, space } from '@/constants/tokens';

const PIECES: { name: string; detail: string; status: string; kind: TagKind; href: Href }[] = [
  { name: 'Chest armor', detail: 'Sam Ortega · ready Nov 20', status: 'Commissioned', kind: 'project', href: '/inbox/sam' },
  { name: 'Elbow pads', detail: 'Marisol is making it · 3 of 9 steps', status: 'In progress', kind: 'new', href: '/projects/tutorial' },
  { name: 'Mask', detail: 'Still looking · see the Market', status: 'Needed', kind: 'forSale', href: { pathname: '/market', params: { show: 'For sale' } } },
  { name: 'Escrima sticks', detail: 'Not decided yet · tap to choose', status: 'Needed', kind: 'forSale', href: '/market/find-maker' },
  { name: 'Clothing', detail: 'Already has it', status: 'Done', kind: 'done', href: '/projects/vigilante' },
];

/** CH1 · Project page · Vigilante: a costume in pieces, who's making each, and what's still needed. */
export default function VigilanteScreen() {
  const { c } = useTheme();
  const [saved, setSaved] = useState(false);
  return (
    <AppScreen title="Project" tab="projects">
      <Thumb label="Vigilante · costume photo" height={220} />
      <Txt variant="heading" accessibilityRole="header">
        Vigilante
      </Txt>
      <Byline person="marisol" prefix="by" detail="Commissioner · Oakland" />
      <Txt>Comic-book vigilante costume for Halloween. Flexible and breathable for warm LA weather.</Txt>
      <View style={styles.tags}>
        <Tag kind="forSale" label="Halloween 2026" />
        <Tag kind="project" label="1 of 5 pieces done" />
      </View>

      <FieldLabel>Pieces</FieldLabel>
      <View>
        {PIECES.map((p) => (
          <Pressable
            key={p.name}
            accessibilityRole="button"
            accessibilityLabel={`${p.name}. ${p.detail}. ${p.status}`}
            onPress={() => router.push(p.href)}
            style={[styles.piece, { borderBottomColor: c.border }]}>
            <View style={styles.flex}>
              <Txt variant="bodyStrong">{p.name}</Txt>
              <Txt variant="caption" color="inkMuted">
                {p.detail}
              </Txt>
            </View>
            <Tag kind={p.kind} label={p.status} />
          </Pressable>
        ))}
      </View>

      <FieldLabel>Saved tutorials · 1</FieldLabel>
      <ListingRow imageLabel="Tutorial" tag="Tutorial" title="Spiky anime wig, from a flat lace-front" meta="Dani Sato · 6 steps · beginner" href="/projects/tutorial" />

      <Button label="Commission a piece" block onPress={() => router.push('/market/find-maker')} />
      <View style={styles.row}>
        <Button label="Shop for pieces" variant="secondary" block style={styles.flex} small onPress={() => router.push({ pathname: '/market', params: { show: 'For sale' } })} />
        <Button label={saved ? 'Shared' : 'Share'} variant="secondary" block style={styles.flex} small onPress={() => setSaved(true)} />
      </View>
      <Txt variant="caption" color="inkMuted" style={styles.center}>
        8 comments · 41 saves
      </Txt>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  piece: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingVertical: space[12], borderBottomWidth: borderWidth.default },
  row: { flexDirection: 'row', gap: space[12] },
  center: { textAlign: 'center' },
});
