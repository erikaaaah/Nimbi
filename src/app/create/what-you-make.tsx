import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, toggle } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { saveCommissions, useMyCommissions } from '@/lib/my-commissions';

const GROUPS = [
  { title: 'Costumes and pieces', options: ['Full costumes', 'Foam armor', 'Props', 'Helmets', 'Masks', 'Wings', 'Creatures', "Kids' costumes", 'Pet costumes', 'Puppets'] },
  { title: 'Sewing and soft goods', options: ['Sewing', 'Alterations', 'Capes and cloaks', 'Millinery and hats', 'Shoes and boots', 'Plush and fur', 'Knitting', 'Crochet'] },
  { title: 'Hair, makeup and finishing', options: ['Wigs', 'Makeup and SFX', 'Painting and weathering', 'LED and electronics', 'Jewelry and accessories'] },
  { title: 'Making methods', options: ['3D printing', 'Resin casting', 'Leatherwork', 'Worbla', 'Papier-mâché', 'Clay sculpture', 'Welding'] },
  { title: 'Help, not just making', options: ['Plans', 'Design sessions', 'Repairs', 'Group or theater orders'] },
];

/** P5w · What you make: everything you'd take a commission for. Buyers filter by these. */
export default function WhatYouMakeScreen() {
  const { ready, settings } = useMyCommissions();
  const [picked, setPicked] = useState<string[]>([]);
  const [extra, setExtra] = useState<string[]>([]);
  // Fill the form once from what's saved, during render rather than in an effect (one render, no flash).
  const [loaded, setLoaded] = useState(false);
  if (ready && !loaded) {
    setLoaded(true);
    const known = GROUPS.flatMap((g) => g.options);
    setPicked(settings.makes.filter((m) => known.includes(m)));
    setExtra(settings.makes.filter((m) => !known.includes(m)));
  }
  const [text, setText] = useState('');
  return (
    <AppScreen title="What you make">
      <Txt variant="headingSmall" accessibilityRole="header">
        What you take commissions for
      </Txt>
      <Txt color="inkMuted">{"Pick everything you'd take on. Buyers can filter by these."}</Txt>
      {GROUPS.map((g) => (
        <View key={g.title} style={styles.group}>
          <Txt variant="label" color="inkMuted">
            {g.title}
          </Txt>
          <ChipChoice options={g.options} value={picked} multi onChange={(o) => setPicked(toggle(picked, o))} />
        </View>
      ))}
      {extra.length ? (
        <View style={styles.group}>
          <Txt variant="label" color="inkMuted">
            Your own
          </Txt>
          <ChipChoice options={extra} value={extra} multi onChange={(o) => setExtra(extra.filter((x) => x !== o))} />
        </View>
      ) : null}
      <View style={styles.addRow}>
        <View style={styles.flex}>
          <Input label="Something else?" value={text} onChangeText={setText} />
        </View>
        <Button
          label="Add"
          variant="secondary"
          disabled={!text.trim()}
          onPress={() => {
            setExtra([...extra, text.trim()]);
            setText('');
          }}
        />
      </View>
      <Txt variant="caption" color="inkMuted">
        It becomes a tag on your profile, so buyers searching for it can find you.
      </Txt>
      <Button
        label="Done"
        block
        onPress={async () => {
          await saveCommissions({ makes: [...picked, ...extra] });
          router.back();
        }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: space[8] },
  addRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space[12] },
});
