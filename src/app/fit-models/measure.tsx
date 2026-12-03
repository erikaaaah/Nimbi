import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Panel } from '@/components/app/blocks';
import { FitModel } from '@/components/ds/art';
import { Txt, useTheme } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const STEPS = [
  { name: 'Height', how: 'Stand straight against a wall, no shoes. Mark the top of the head, then measure from the floor to the mark.' },
  { name: 'Chest', how: 'Wrap the tape around the fullest part of the chest, under the arms. Keep it level and snug, not tight.' },
  { name: 'Waist', how: 'Measure around the natural waist, the narrowest part, usually just above the belly button. Leave room for one finger.' },
  { name: 'Hips', how: 'With feet together, measure around the fullest part of the hips and seat.' },
  { name: 'Inseam', how: 'Measure along the inside of the leg from the crotch to the ankle bone. Or measure a pair of pants that fit well.' },
  { name: 'Shoulders', how: 'Across the back, from the edge of one shoulder to the other.' },
];

/** W3 · How to measure. */
export default function HowToMeasureScreen() {
  const { c } = useTheme();
  return (
    <AppScreen title="How to measure" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        How to measure
      </Txt>
      <Txt color="inkMuted">
        {"Use a soft tape measure over light clothing. It's easier with a helper. Measure twice if you're unsure."}
      </Txt>
      <View style={styles.figure}>
        <FitModel figure="athletic" height={200} label="Fit model figure" />
      </View>
      {STEPS.map((s, i) => (
        <Panel key={s.name} style={styles.step}>
          <View style={[styles.num, { backgroundColor: c.ink }]}>
            <Txt variant="bodyStrong" style={{ color: c.onInk }}>
              {i + 1}
            </Txt>
          </View>
          <View style={styles.flex}>
            <Txt variant="bodyStrong">{s.name}</Txt>
            <Txt>{s.how}</Txt>
          </View>
        </Panel>
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  figure: { alignItems: 'center', paddingVertical: space[8] },
  step: { flexDirection: 'row', gap: space[12] },
  num: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
