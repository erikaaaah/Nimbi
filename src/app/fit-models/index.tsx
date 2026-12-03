import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { DashedButton } from '@/components/app/blocks';
import { FitModel } from '@/components/ds/art';
import { ChevronRight } from '@/components/ds/icons';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';

const MODELS = [
  { id: 'marisol', name: 'Marisol', detail: '6 measurements · Sep 2026', figure: 'hourglass' as const, kind: 'adult' },
  { id: 'mia', name: 'Mia', detail: '6 measurements · Oct 12, 2026', figure: 'child' as const, kind: 'child' },
  { id: 'leo', name: 'Leo', detail: '6 measurements · Aug 2026', figure: 'child' as const, kind: 'child' },
  { id: 'lola', name: 'Lola · dog', detail: 'Back, neck, chest · Oct 2026', figure: 'dog' as const, kind: 'pet' },
];

/** W1 · Your fit models: set someone up once; every project for them uses their latest measurements. */
export default function FitModelsScreen() {
  const { c } = useTheme();
  return (
    <AppScreen title="Your fit models" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        Your fit models
      </Txt>
      <Txt color="inkMuted">Set someone up once. Every project for them uses their latest measurements.</Txt>
      {MODELS.map((m) => (
        <Pressable
          key={m.id}
          accessibilityRole="button"
          accessibilityLabel={`${m.name}. ${m.detail}`}
          onPress={() => router.push({ pathname: '/fit-models/add', params: { kind: m.kind, name: m.name.split(' ')[0] } })}
          style={[styles.row, { backgroundColor: c.surface, borderColor: c.border }]}>
          <View style={styles.figure}>
            <FitModel figure={m.figure} height={56} label={m.name} />
          </View>
          <View style={styles.flex}>
            <Txt variant="bodyStrong">{m.name}</Txt>
            <Txt variant="caption" color="inkMuted">
              {m.detail}
            </Txt>
          </View>
          <ChevronRight color={c.inkMuted} />
        </Pressable>
      ))}
      <DashedButton label="+ Add a fit model" onPress={() => router.push('/fit-models/add')} />
      <Txt variant="caption" color="inkMuted">
        Only makers you send a request to see measurements, so they can price the material. Access ends if they decline.
      </Txt>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[12], borderRadius: radius.large, borderWidth: borderWidth.default },
  figure: { width: 56, alignItems: 'center' },
});
