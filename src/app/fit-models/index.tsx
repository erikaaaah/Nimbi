import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, DashedButton } from '@/components/app/blocks';
import { FitModel } from '@/components/ds/art';
import { ChevronRight } from '@/components/ds/icons';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { fitModelDetail, useMyFitModels } from '@/lib/my-fit-models';

/** W1 · Your fit models: set someone up once; every project for them uses their latest measurements. */
export default function FitModelsScreen() {
  const { c } = useTheme();
  // Logged in, your own fit models (none until you add one); logged out, the demo family.
  const { ready, models } = useMyFitModels();
  return (
    <AppScreen title="Your fit models" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        Your fit models
      </Txt>
      <Txt color="inkMuted">Set someone up once. Every project for them uses their latest measurements.</Txt>
      {ready && models.length === 0 ? (
        <Txt variant="caption" color="inkMuted">
          No fit models yet. Add the people (or pets) you make costumes for, with a figure and a few measurements.
        </Txt>
      ) : null}
      {models.map((m) => (
        <Pressable
          key={m.id}
          accessibilityRole="button"
          accessibilityLabel={`${m.name}. ${fitModelDetail(m)}`}
          onPress={() => router.push({ pathname: '/fit-models/add', params: { id: m.id } })}
          style={[styles.row, { backgroundColor: c.surface, borderColor: c.border }]}>
          <View style={styles.figure}>
            {m.photo ? <Avatar name={m.name} uri={m.photo} size={56} /> : <FitModel figure={m.figure} height={56} label={m.name} />}
          </View>
          <View style={styles.flex}>
            <Txt variant="bodyStrong">{m.name}</Txt>
            <Txt variant="caption" color="inkMuted">
              {fitModelDetail(m)}
            </Txt>
          </View>
          <ChevronRight color={c.inkMuted} />
        </Pressable>
      ))}
      <DashedButton label="+ Add a fit model" onPress={() => router.push('/fit-models/add')} />
      <Txt variant="caption" color="inkMuted">
        Measurements stay on this phone. Only makers you send a request to see them, so they can price the material. Access ends if they decline.
      </Txt>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[12], borderRadius: radius.large, borderWidth: borderWidth.default },
  figure: { width: 56, alignItems: 'center' },
});
