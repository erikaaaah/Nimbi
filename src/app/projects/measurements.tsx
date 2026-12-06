import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, DashedButton } from '@/components/app/blocks';
import { FitModel } from '@/components/ds/art';
import { GraphPaper } from '@/components/ds/brand';
import { Button, Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { people, type PersonId } from '@/data/hallola';
import { useMyFitModels } from '@/lib/my-fit-models';

/** "Measured Oct 12", read as a local day so a bare date doesn't slip back a day. */
function measured(updatedAt: string) {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(updatedAt) ? new Date(`${updatedAt}T12:00:00`) : new Date(updatedAt);
  return `Measured ${day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

/**
 * C2 · Measurements: the fit model's figure on graph paper and their numbers, checked before
 * they go to the maker. Only that maker sees them. Change them on the fit model (W2).
 */
export default function MeasurementsScreen() {
  const { c } = useTheme();
  const { maker = 'rosa', who = 'mia' } = useLocalSearchParams<{ maker?: PersonId; who?: string }>();
  const { models, ready } = useMyFitModels();
  const model = models.find((m) => m.id === who) ?? models[0];
  const first = people[maker].name.split(' ')[0];
  const [size, setSize] = useState('');

  const send = () => router.replace({ pathname: '/projects/request-sent', params: { maker } });

  if (!model) {
    return (
      <AppScreen title="Measurements" tab="projects">
        <Txt variant="heading" accessibilityRole="header">
          Measurements
        </Txt>
        <Txt color="inkMuted">{ready ? `Add a fit model so ${first} knows the sizes to make.` : ''}</Txt>
        <DashedButton label="+ Add a fit model" onPress={() => router.push('/fit-models/add')} />
      </AppScreen>
    );
  }

  const rows = Object.entries(model.values).filter(([, v]) => v?.trim());

  return (
    <AppScreen title="Measurements" tab="projects">
      <Txt variant="heading" accessibilityRole="header">
        {`${model.name}'s measurements`}
      </Txt>
      <View style={styles.meta}>
        <Txt variant="caption" color="inkMuted" style={styles.flex}>
          {measured(model.updatedAt)}
        </Txt>
        <View style={[styles.shared, { backgroundColor: c.surface, borderColor: c.border }]} accessibilityLabel={`Only ${first} can see these`}>
          <Avatar person={maker} size={20} />
          <Txt variant="caption">{`Only ${first} can see`}</Txt>
        </View>
      </View>

      <View style={[styles.figure, { backgroundColor: c.surface, borderColor: c.border }]}>
        <GraphPaper />
        <FitModel figure={model.figure} height={250} label={`${model.name}'s figure`} />
      </View>

      {rows.length ? (
        rows.map(([label, value]) => (
          <View key={label} style={[styles.row, { borderColor: c.border }]}>
            <Txt variant="caption" color="inkMuted" style={styles.flex}>
              {label}
            </Txt>
            <Txt variant="caption">{`${value} ${model.unit}`}</Txt>
          </View>
        ))
      ) : (
        <Txt color="inkMuted">{`No measurements yet. Add them so ${first} can size it.`}</Txt>
      )}

      <Input label="Usual size (optional)" placeholder="e.g. Kids 8" value={size} onChangeText={setSize} />

      <Button label="Send request" block onPress={send} />
      <Button
        label={`Update ${model.name}'s measurements`}
        variant="secondary"
        block
        onPress={() => router.push({ pathname: '/fit-models/add', params: { id: model.id } })}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  shared: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[8],
    paddingLeft: space[8],
    paddingRight: space[12],
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: borderWidth.default,
  },
  figure: {
    height: 300,
    borderRadius: radius.large,
    borderWidth: borderWidth.default,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    paddingHorizontal: space[16],
    borderRadius: radius.medium,
    borderWidth: borderWidth.default,
  },
});
