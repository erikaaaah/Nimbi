import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { DashedButton, Panel, TextLink, Thumb } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';

const PIECES = [
  { name: 'Chest armor', status: 'Sam is making it', note: 'Black foam with a blue emblem across the chest. It has to bend when I raise my arms.' },
  { name: 'Mask', status: 'Still looking', note: 'A simple black mask, matte, that stays put without glue.' },
  { name: 'Elbow pads', status: "I'm making it", note: 'Black foam with blue accent lines, on elastic straps.' },
  { name: 'Escrima sticks', status: 'Not decided', note: 'Two lightweight sticks with blue grip tape. They need to be convention-safe.' },
  { name: 'Clothing', status: 'Already have it', note: 'A fitted black long-sleeve top and stretch pants underneath everything.' },
];

/** F1 · Look board, and F1b with pictures added: everything the look needs, piece by piece. */
export default function LookBoardScreen() {
  const { c } = useTheme();
  const [pics, setPics] = useState<Record<string, number>>({});
  const [extra, setExtra] = useState(0);
  return (
    <AppScreen title="Look board" tab="projects" right={<TextLink label="Share" underline={false} onPress={() => router.push('/projects/request?maker=sam')} />}>
      <Txt variant="heading" accessibilityRole="header">
        Vigilante
      </Txt>
      <Txt color="inkMuted">
        Everything the look needs, piece by piece. Send it with a request so a maker sees exactly what you mean.
      </Txt>
      <Panel style={styles.fit}>
        <View style={styles.flex}>
          <Txt variant="bodyStrong">Fit model · Marisol</Txt>
          <Txt variant="caption" color="inkMuted">
            Height 165 · Chest 88 · Waist 72 · Hips 96 cm
          </Txt>
        </View>
        <TextLink label="Change" underline={false} href="/fit-models" />
      </Panel>

      {[...PIECES, ...Array.from({ length: extra }, (_, i) => ({ name: `New piece ${i + 1}`, status: 'Not decided', note: '' }))].map((p) => (
        <Panel key={p.name}>
          <View style={styles.head}>
            <Txt variant="headingSmall" style={styles.flex}>
              {p.name}
            </Txt>
            <Tag kind="forSale" label={p.status} />
          </View>
          <View style={styles.pics}>
            {Array.from({ length: pics[p.name] ?? 0 }).map((_, i) => (
              <Thumb key={i} label={`Picture ${i + 1}`} size={72} />
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add a picture for ${p.name}`}
              onPress={() => setPics({ ...pics, [p.name]: (pics[p.name] ?? 0) + 1 })}
              style={[styles.add, { backgroundColor: c.subtle }]}>
              <Txt variant="headingSmall">+</Txt>
              <Txt variant="caption" color="inkMuted">
                Add
              </Txt>
            </Pressable>
          </View>
          {p.note ? <Txt>{p.note}</Txt> : null}
          <TextLink label="✎ Sketch and mark up" underline={false} href="/projects/markup" />
        </Panel>
      ))}

      <DashedButton label="+ Add a piece" onPress={() => setExtra(extra + 1)} />
      <Button label="Share with a maker" block onPress={() => router.push('/market/find-maker')} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fit: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  pics: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  add: { width: 72, height: 72, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
});
