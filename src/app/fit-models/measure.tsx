import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { type FigureName } from '@/components/ds/artwork';
import { hasMeasureGuides, MeasureFigure, type MeasureStep } from '@/components/ds/measure-figure';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';

const STEPS: { name: MeasureStep; how: string }[] = [
  { name: 'Height', how: 'Stand straight against a wall, no shoes. Mark the top of the head, then measure from the floor to the mark.' },
  { name: 'Chest', how: 'Wrap the tape around the fullest part of the chest, under the arms. Keep it level and snug, not tight.' },
  { name: 'Waist', how: 'Measure around the natural waist, the narrowest part, usually just above the belly button. Leave room for one finger.' },
  { name: 'Hips', how: 'With feet together, measure around the fullest part of the hips and seat.' },
  { name: 'Inseam', how: 'Measure along the inside of the leg from the crotch to the ankle bone. Or measure a pair of pants that fit well.' },
  { name: 'Shoulders', how: 'Across the back, from the edge of one shoulder to the other.' },
];

/**
 * W3 · How to measure. Shows the figure picked on Add a fit model (?figure=), and tapping
 * a step draws where the tape goes on it.
 */
export default function HowToMeasureScreen() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ figure?: string }>();
  const figure = (params.figure && hasMeasureGuides(params.figure as FigureName) ? params.figure : 'athletic') as FigureName;
  const [step, setStep] = useState<MeasureStep | null>(null);
  return (
    <AppScreen title="How to measure" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        How to measure
      </Txt>
      <Txt color="inkMuted">{"Use a soft tape measure over light clothing. It's easier with a helper."}</Txt>
      {/* The figure stays in view: numbered choices sit right under it, and the chosen step's how-to below. */}
      <View style={styles.figure}>
        <MeasureFigure figure={figure} step={step} />
      </View>
      <View style={styles.choices}>
        {STEPS.map((s, i) => {
          const on = step === s.name;
          return (
            <Pressable
              key={s.name}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${i + 1}. ${s.name}`}
              onPress={() => setStep(on ? null : s.name)}
              style={[styles.choice, { backgroundColor: on ? c.ink : c.surface, borderColor: on ? c.ink : c.border }]}>
              <View style={[styles.num, { backgroundColor: on ? c.accent : c.subtle }]}>
                <Txt variant="caption" style={{ color: on ? c.onAccent : c.ink }}>
                  {i + 1}
                </Txt>
              </View>
              <Txt variant="caption" color={on ? 'onInk' : 'ink'}>
                {s.name}
              </Txt>
            </Pressable>
          );
        })}
      </View>
      {step ? (
        <View style={[styles.how, { backgroundColor: c.surface, borderColor: c.selected }]}>
          <Txt variant="bodyStrong">{step}</Txt>
          <Txt>{STEPS.find((s) => s.name === step)?.how}</Txt>
        </View>
      ) : (
        <Txt variant="caption" color="inkMuted" style={styles.center}>
          Tap a measurement to see where the tape goes.
        </Txt>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  figure: { alignItems: 'center', paddingVertical: space[8] },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8], justifyContent: 'center' },
  choice: { flexDirection: 'row', alignItems: 'center', gap: space[8], paddingVertical: 6, paddingLeft: 6, paddingRight: space[12], borderRadius: radius.pill, borderWidth: 1 },
  num: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  how: { gap: space[4], padding: space[16], borderRadius: radius.large, borderWidth: 2 },
  center: { textAlign: 'center' },
});
