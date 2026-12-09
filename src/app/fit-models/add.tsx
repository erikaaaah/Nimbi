import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ChipChoice, FieldLabel, Panel, TextLink } from '@/components/app/blocks';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { FitModel } from '@/components/ds/art';
import { figureArt, type FigureName } from '@/components/ds/artwork';
import { PET_STEPS } from '@/components/ds/measure-figure';
import { Button, Input } from '@/components/ds/controls';
import { FocusRing, Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { type FitModelKind, saveFitModel, useMyFitModels } from '@/lib/my-fit-models';

const CHILD: FigureName[] = ['child', 'baby'];
const ADULT: FigureName[] = ['petite', 'slim', 'athletic', 'hourglass', 'pear', 'apple', 'plus-size', 'tall-and-broad'];
const PET: FigureName[] = ['dog', 'cat', 'rabbit'];
const PERSON_MEASURES = ['Height', 'Chest', 'Waist', 'Hips', 'Inseam', 'Shoulders'];
const PET_MEASURES: string[] = PET_STEPS;
const label = (f: FigureName) => f.replace(/-/g, ' ').replace(/^./, (x) => x.toUpperCase());

/**
 * W2 · Add a fit model: child (W2), adult (W2a), or pet (W2p). The figure carries the shape for
 * measurements; a photo is optional, just so you can tell them apart, and stays on this phone.
 * With ?id= it edits that fit model. Saving keeps it on this phone (see my-fit-models).
 */
export default function AddFitModelScreen() {
  const params = useLocalSearchParams<{ id?: string; kind?: FitModelKind; name?: string }>();
  const { models, demo } = useMyFitModels();
  const existing = params.id ? models.find((m) => m.id === params.id) : undefined;
  const [who, setWho] = useState(params.kind === 'pet' ? 'Pet' : 'Person');
  const [age, setAge] = useState(params.kind === 'adult' ? 'Adult' : 'Child');
  const [name, setName] = useState(params.name ?? '');
  const [figure, setFigure] = useState<FigureName>(params.kind === 'pet' ? 'dog' : params.kind === 'adult' ? 'hourglass' : 'child');
  const [gender, setGender] = useState<string | null>(null);
  const [unit, setUnit] = useState('in');
  const [values, setValues] = useState<Record<string, string>>({});
  const [size, setSize] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();
  const { c } = useTheme();
  const picker = usePhotoPicker({ title: 'Fit model photo', onPicked: (uris) => setPhoto(uris[0]) });

  // Editing: fill the form once the saved fit model has loaded (during render, so it's one pass).
  const [filled, setFilled] = useState(false);
  if (existing && !filled) {
    setFilled(true);
    setWho(existing.kind === 'pet' ? 'Pet' : 'Person');
    setAge(existing.kind === 'adult' ? 'Adult' : 'Child');
    setName(existing.name);
    setFigure(existing.figure);
    setGender(existing.gender ?? null);
    setUnit(existing.unit);
    setValues(existing.values);
    setSize(existing.size ?? '');
    setPhoto(existing.photo);
  }

  const save = async () => {
    // The demo family (logged out) can be looked at but isn't saved.
    if (!demo) {
      await saveFitModel({
        id: existing?.id ?? `fm-${Date.now()}`,
        name: name.trim(),
        kind: who === 'Pet' ? 'pet' : age === 'Adult' ? 'adult' : 'child',
        figure,
        gender,
        unit,
        values,
        size: size.trim(),
        photo,
        updatedAt: new Date().toISOString(),
      });
    }
    router.back();
  };

  const [rowWidth, setRowWidth] = useState(0);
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
    <AppScreen title={existing ? `Edit ${existing.name}` : 'Add a fit model'} tab="profile">
      <ChipChoice options={['Person', 'Pet']} value={who} onChange={pickWho} />
      {/* Tap the circle to take a photo of them or choose one from your library. */}
      <View style={styles.photoRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={photo ? `Photo of ${name || 'this fit model'}. Change photo` : 'Add a photo'}
          onPress={picker.open}>
          <Avatar name={name || '?'} uri={photo} size={72} />
          <View style={[styles.photoBadge, { backgroundColor: c.surface, borderColor: c.border }]}>
            <Txt variant="caption" style={styles.badgeText}>
              {photo ? '✎' : '+'}
            </Txt>
          </View>
        </Pressable>
        <View style={styles.photoLinks}>
          <TextLink label={photo ? 'Change photo' : 'Add a photo'} underline={false} onPress={picker.open} />
          {photo ? <TextLink label="Remove photo" underline={false} tone="inkMuted" onPress={() => setPhoto(undefined)} /> : null}
        </View>
      </View>
      {picker.ui}
      <Input label="Name or nickname" value={name} onChangeText={setName} />

      <FieldLabel>Figure</FieldLabel>
      {pet ? null : (
        <>
          <Txt color="inkMuted">Age group</Txt>
          <ChipChoice options={['Child', 'Adult']} value={age} onChange={pickAge} />
        </>
      )}
      <Txt color="inkMuted">{pet ? 'Animal' : age === 'Child' ? 'Figure type' : 'Body shape'}</Txt>
      {/* Three tiles to a row, sized from the row's measured width so they run edge to edge. */}
      <View style={styles.figures} onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}>
        {figures.map((f) => (
          <FigureTile
            key={f}
            figure={f}
            width={rowWidth ? (rowWidth - TILE_GAP * 2) / 3 - 0.01 : undefined}
            selected={figure === f}
            onPress={() => setFigure(f)}
          />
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
        <TextLink label="How to measure ›" underline={false} href={{ pathname: '/fit-models/measure', params: { figure } }} />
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
      <Input label="Usual size" value={size} onChangeText={setSize} />
      <Button label={`Save ${name || 'fit model'}`} block disabled={!name.trim()} onPress={save} />
    </AppScreen>
  );
}

/**
 * One figure choice. Every tile is the same size (three to a row), and the drawing is
 * scaled to fit inside it by height or width, so wide animals like the dog stay inside.
 */
function FigureTile({ figure, width, selected, onPress }: { figure: FigureName; width?: number; selected: boolean; onPress: () => void }) {
  const { c } = useTheme();
  const { handlers, focused } = useInteraction();
  const [box, setBox] = useState(0);
  const art = figureArt[figure];
  const artHeight = box ? Math.min(ART_HEIGHT, (box * art.height) / art.width) : ART_HEIGHT;
  return (
    <FocusRing on={focused} radius={radius.medium} style={width ? { width } : styles.tileSlot}>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={label(figure)}
        aria-checked={selected}
        onPress={onPress}
        {...handlers}
        style={[
          styles.tile,
          { backgroundColor: c.surface, borderColor: selected ? c.borderStrong : c.border, borderWidth: selected ? borderWidth.strong : borderWidth.default },
        ]}>
        <View style={styles.tileArt} onLayout={(e) => setBox(e.nativeEvent.layout.width)}>
          {box ? <FitModel figure={figure} height={artHeight} label={label(figure)} /> : null}
        </View>
        <Txt variant="caption" color={selected ? 'accentPressed' : 'ink'}>
          {label(figure)}
        </Txt>
      </Pressable>
    </FocusRing>
  );
}

const ART_HEIGHT = 90;
const TILE_GAP = space[8];

const styles = StyleSheet.create({
  flex: { flex: 1 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  photoLinks: { gap: space[8] },
  photoBadge: { position: 'absolute', right: -2, bottom: -2, width: 26, height: 26, borderRadius: 13, borderWidth: borderWidth.default, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontWeight: '600' },
  figures: { flexDirection: 'row', flexWrap: 'wrap', gap: TILE_GAP },
  // Until the row is measured.
  tileSlot: { width: '31.5%' },
  tile: { alignItems: 'center', gap: space[4], padding: space[8], borderRadius: radius.medium },
  tileArt: { alignSelf: 'stretch', height: 96, alignItems: 'center', justifyContent: 'flex-end' },
  measureHead: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[12] },
  cell: { width: '47%', flexGrow: 1 },
});
