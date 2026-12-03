import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ChipChoice, FieldLabel, Panel, TextLink } from '@/components/app/blocks';
import { FitModel } from '@/components/ds/art';
import { type FigureName } from '@/components/ds/artwork';
import { Button, Input } from '@/components/ds/controls';
import { FocusRing, Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';

const CHILD: FigureName[] = ['child', 'baby'];
const ADULT: FigureName[] = ['petite', 'slim', 'athletic', 'hourglass', 'pear', 'apple', 'plus-size', 'tall-and-broad'];
const PET: FigureName[] = ['dog', 'cat', 'rabbit'];
const PERSON_MEASURES = ['Height', 'Chest', 'Waist', 'Hips', 'Inseam', 'Shoulders'];
const PET_MEASURES = ['Back length', 'Neck', 'Chest', 'Hips', 'Inseam', 'Shoulders'];
const label = (f: FigureName) => f.replace(/-/g, ' ').replace(/^./, (x) => x.toUpperCase());

/** W2 · Add a fit model: child (W2), adult (W2a), or pet (W2p). Pick a figure, never a photo. */
export default function AddFitModelScreen() {
  const params = useLocalSearchParams<{ kind?: 'child' | 'adult' | 'pet'; name?: string }>();
  const [who, setWho] = useState(params.kind === 'pet' ? 'Pet' : 'Person');
  const [age, setAge] = useState(params.kind === 'adult' ? 'Adult' : 'Child');
  const [name, setName] = useState(params.name ?? '');
  const [figure, setFigure] = useState<FigureName>(params.kind === 'pet' ? 'dog' : params.kind === 'adult' ? 'hourglass' : 'child');
  const [gender, setGender] = useState<string | null>(null);
  const [unit, setUnit] = useState('in');
  const [values, setValues] = useState<Record<string, string>>({});
  const [size, setSize] = useState('');

  const pet = who === 'Pet';
  const figures = pet ? PET : age === 'Child' ? CHILD : ADULT;
  const measures = pet ? PET_MEASURES : PERSON_MEASURES;

  const pickWho = (w: string) => {
    setWho(w);
    setFigure(w === 'Pet' ? 'dog' : age === 'Child' ? 'child' : 'hourglass');
  };
  const pickAge = (a: string) => {
    setAge(a);
    setFigure(a === 'Child' ? 'child' : 'hourglass');
  };

  return (
    <AppScreen title="Add a fit model" tab="profile">
      <ChipChoice options={['Person', 'Pet']} value={who} onChange={pickWho} />
      <Avatar name={name || '?'} size={56} />
      <Input label="Name or nickname" value={name} onChangeText={setName} placeholder={pet ? 'Lola' : 'Mia'} />

      <FieldLabel>Figure</FieldLabel>
      {pet ? null : (
        <>
          <Txt color="inkMuted">Age group</Txt>
          <ChipChoice options={['Child', 'Adult']} value={age} onChange={pickAge} />
        </>
      )}
      <Txt color="inkMuted">{pet ? 'Animal' : age === 'Child' ? 'Figure type' : 'Body shape'}</Txt>
      <View style={styles.figures}>
        {figures.map((f) => (
          <FigureTile key={f} figure={f} selected={figure === f} onPress={() => setFigure(f)} />
        ))}
      </View>

      {pet ? null : (
        <>
          <FieldLabel>Gender (optional)</FieldLabel>
          <ChipChoice options={['Girl', 'Boy', 'Non-binary', 'Prefer not to say']} value={gender} onChange={(g) => setGender(gender === g ? null : g)} />
        </>
      )}

      <Panel>
        <View style={styles.measureHead}>
          <Txt variant="bodyStrong" style={styles.flex}>
            Measurements
          </Txt>
          <ChipChoice options={['in', 'cm']} value={unit} onChange={setUnit} />
        </View>
        {pet ? (
          <Txt variant="caption" color="inkMuted">
            {"Measure while they're standing, from the base of the neck."}
          </Txt>
        ) : (
          <TextLink label="Not sure how? How to measure ›" underline={false} href="/fit-models/measure" />
        )}
        <View style={styles.grid}>
          {measures.map((m) => (
            <View key={m} style={styles.cell}>
              <Input
                label={`${m} · ${unit}`}
                value={values[m] ?? ''}
                onChangeText={(v) => setValues({ ...values, [m]: v })}
                inputProps={{ keyboardType: 'decimal-pad' }}
              />
            </View>
          ))}
        </View>
      </Panel>
      <Input label="Usual size" placeholder={pet ? 'e.g. Small' : age === 'Child' ? 'e.g. Kids 8' : "e.g. Women's M"} value={size} onChangeText={setSize} />
      <Button label={`Save ${name || 'fit model'}`} block disabled={!name.trim()} onPress={() => router.back()} />
    </AppScreen>
  );
}

function FigureTile({ figure, selected, onPress }: { figure: FigureName; selected: boolean; onPress: () => void }) {
  const { c } = useTheme();
  const { handlers, focused } = useInteraction();
  return (
    <FocusRing on={focused} radius={radius.medium}>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={label(figure)}
        aria-checked={selected}
        onPress={onPress}
        {...handlers}
        style={[
          styles.tile,
          { backgroundColor: c.surface, borderColor: selected ? c.selected : c.border, borderWidth: selected ? borderWidth.strong : borderWidth.default },
        ]}>
        <View style={styles.tileArt}>
          <FitModel figure={figure} height={90} label={label(figure)} />
        </View>
        <Txt variant="caption" color={selected ? 'accentPressed' : 'ink'}>
          {label(figure)}
        </Txt>
      </Pressable>
    </FocusRing>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  figures: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  tile: { width: 96, alignItems: 'center', gap: space[4], padding: space[8], borderRadius: radius.medium },
  tileArt: { height: 96, justifyContent: 'flex-end' },
  measureHead: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[12] },
  cell: { width: '47%', flexGrow: 1 },
});
