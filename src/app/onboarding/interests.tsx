import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { WorkroomPattern } from '@/components/ds/brand';
import { Button, Input, PhotoTile } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const STYLES: { label: string; photo?: ImageSourcePropType }[] = [
  { label: 'Fantasy' },
  { label: 'Sci-fi' },
  { label: 'Spooky', photo: require('../../../assets/onboarding/spooky-lantern.jpg') },
  { label: 'Whimsical' },
  { label: 'Historical' },
  { label: 'Anime' },
  { label: 'Creatures' },
  { label: 'Cute and cozy' },
];

/** O3 · What are you into? Pick styles by picture first; typing is the fallback. Step 1 of 7. */
export default function InterestsScreen() {
  const [picked, setPicked] = useState<string[]>([]);
  const [other, setOther] = useState('');
  const ready = picked.length > 0 || other.trim().length > 0;

  const toggle = (label: string) =>
    setPicked((p) => (p.includes(label) ? p.filter((x) => x !== label) : [...p, label]));

  const rows = [];
  for (let i = 0; i < STYLES.length; i += 2) rows.push(STYLES.slice(i, i + 2));

  return (
    <DsScreen background={<WorkroomPattern />} topBar={<TopBar title="1 of 7" onBack={() => router.back()} />}>
      <View style={styles.head}>
        <Txt variant="heading" accessibilityRole="header">
          What are you into?
        </Txt>
        <Txt color="inkMuted">Pick a few styles you love, or add your own. This shapes what you see first.</Txt>
      </View>

      <View style={styles.grid} accessibilityRole="list">
        {rows.map((row) => (
          <View key={row[0].label} style={styles.row}>
            {row.map((s) => (
              <PhotoTile
                key={s.label}
                label={s.label}
                source={s.photo}
                selected={picked.includes(s.label)}
                onPress={() => toggle(s.label)}
                fill
              />
            ))}
          </View>
        ))}
      </View>

      <Input
        label="Something else?"
        placeholder="Type your own, like cottagecore"
        value={other}
        onChangeText={setOther}
        inputProps={{ autoCapitalize: 'none', returnKeyType: 'done' }}
      />

      <Button
        label="Next"
        block
        disabled={!ready}
        accessibilityLabel={ready ? 'Next' : 'Next. Pick at least one style first'}
        // Steps 2 to 7 aren't built yet; for now the flow ends in the Studio.
        onPress={() => router.replace('/studio')}
      />
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[8] },
  grid: { gap: space[12] },
  row: { flexDirection: 'row', gap: space[12] },
});
