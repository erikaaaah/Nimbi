import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { TextLink } from '@/components/app/blocks';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { fitModelById, people, type PersonId } from '@/data/hallola';

const MIA = [
  { label: 'Height', value: '132 cm' },
  { label: 'Chest', value: '64 cm' },
  { label: 'Waist', value: '58 cm' },
  { label: 'Hips', value: '68 cm' },
  { label: 'Inseam', value: '58 cm' },
  { label: 'Shoulders', value: '30 cm' },
];

/** C2 · Measurements: the fit model's numbers, checked before they go to the maker. */
export default function MeasurementsScreen() {
  const { maker = 'rosa', who = 'mia' } = useLocalSearchParams<{ maker?: PersonId; who?: string }>();
  const model = fitModelById(who);
  const first = people[maker].name.split(' ')[0];
  const [values, setValues] = useState(MIA.map((m) => m.value));
  const [size, setSize] = useState('Kids 8');

  return (
    <AppScreen title="Measurements" tab="projects">
      <Txt variant="heading" accessibilityRole="header">
        {`${model.name}'s measurements`}
      </Txt>
      <View style={styles.meta}>
        <Txt variant="caption" color="inkMuted">
          {model.detail}
        </Txt>
        <Tag kind="forSale" label={`Only ${first} can see`} />
      </View>

      <View style={styles.grid}>
        {MIA.map((m, i) => (
          <View key={m.label} style={styles.cell}>
            <Input
              label={m.label}
              value={values[i]}
              onChangeText={(v) => setValues(values.map((x, j) => (j === i ? v : x)))}
              inputProps={{ keyboardType: 'numbers-and-punctuation' }}
            />
          </View>
        ))}
      </View>
      <Input label="Usual size (optional)" value={size} onChangeText={setSize} />

      <Button label="Send request" block onPress={() => router.replace({ pathname: '/projects/request-sent', params: { maker } })} />
      <TextLink center label={`Update ${model.name}'s measurements`} tone="ink" href="/fit-models/add" />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[12] },
  cell: { width: '47%', flexGrow: 1 },
});
