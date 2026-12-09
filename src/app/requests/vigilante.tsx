import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, FieldLabel, Quote, TextLink } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';

/** The board the pins come from (Madison's "vigilante cosplay" board). */
const BOARD = 'https://www.pinterest.com/maddawg1102/vigilante-cosplay/';

/**
 * The board's 15 pins, shown from Pinterest's image server rather than copied into the repo:
 * most are comic art and other people's cosplay photos. Placeholder until requests carry
 * their own uploaded references.
 */
const PINS = [
  'c3/5a/34/c35a342ecfd7828e8a62c54e4602c4ad',
  '21/f7/88/21f788f4d5090e9078308d695f076f46',
  '7a/9f/99/7a9f99667c8f0ce9158918c7d6189acb',
  '7a/9d/aa/7a9daa848b369ac90e0473656449ef13',
  'f8/4f/d8/f84fd85ee77798bac9cfbdbc406b3f77',
  '0c/a4/2e/0ca42ee203b1adee123172751629b6fe',
  'ce/78/b2/ce78b2b145e31130ec6da77786e82526',
  'ce/8d/b5/ce8db528e023767dcf0edfb0c758ab56',
  'd0/3b/e7/d03be7ffe11cae081a96f266408827eb',
  '5e/c8/d1/5ec8d1b90c7b724c496a5fb102dbc416',
  'c3/06/87/c306874b5f96afa3faf9f76a1ab67866',
  'f1/ea/15/f1ea155a21387c490d0a4c5bec9c4e88',
  'ba/d6/0b/bad60b644c38d46ea6d75b68eb75a204',
  'f8/6f/33/f86f3383aef0a75957bfe7c762c22c64',
  '1b/db/0a/1bdb0a2d0dfe438ea41d61ef59cedc86',
].map((p) => `https://i.pinimg.com/736x/${p}.jpg`);

/** Domino's request (placeholder name): a vigilante cosplay, with the moodboard that came with it. */
export default function VigilanteRequestScreen() {
  // Pins alternate between two columns, like a Pinterest board.
  const columns = [PINS.filter((_, i) => i % 2 === 0), PINS.filter((_, i) => i % 2 === 1)];
  return (
    <AppScreen title="Request" tab="projects">
      <View style={styles.from}>
        <Avatar name="Domino" size={44} />
        <View style={styles.flex}>
          <Txt variant="bodyStrong">From Domino</Txt>
          <Txt variant="caption" color="inkMuted">
            New request
          </Txt>
        </View>
      </View>
      <Tag kind="forSale" label="Vigilante cosplay" />
      <Quote text="Hi, love your work. I am working on a vigilante cosplay but need custom armor pieces, mask, and his iconic escrima sticks. I already have the undershirt and cargo pants. Think this can be done by Halloween?" />
      <View style={styles.head}>
        <FieldLabel>{`Moodboard · ${PINS.length} pins`}</FieldLabel>
        <TextLink label="Open in Pinterest" underline={false} onPress={() => Linking.openURL(BOARD)} />
      </View>
      <View style={styles.board}>
        {columns.map((col, c) => (
          <View key={c} style={styles.column}>
            {col.map((uri) => (
              <Pin key={uri} uri={uri} n={PINS.indexOf(uri) + 1} />
            ))}
          </View>
        ))}
      </View>
      <Button label="Write a quote" block onPress={() => router.push({ pathname: '/requests/quote', params: { for: 'domino' } })} />
      <Button label="Ask a question" variant="secondary" block small onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'domino' } })} />
    </AppScreen>
  );
}

/** One pin at its own shape: square until the picture loads, then its real proportions. */
function Pin({ uri, n }: { uri: string; n: number }) {
  const { c } = useTheme();
  const [ratio, setRatio] = useState(1);
  return (
    <View style={[styles.pin, { aspectRatio: ratio, backgroundColor: c.subtle, borderColor: c.border }]}>
      <Image
        source={{ uri }}
        accessibilityLabel={`Moodboard pin ${n} of ${PINS.length}`}
        resizeMode="cover"
        onLoad={() => Image.getSize(uri, (w, h) => setRatio(w / h))}
        style={styles.fill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  from: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  board: { flexDirection: 'row', gap: space[8], alignItems: 'flex-start' },
  column: { flex: 1, gap: space[8] },
  pin: { width: '100%', borderRadius: radius.medium, borderWidth: borderWidth.default, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
});
