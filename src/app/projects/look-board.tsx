import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { DashedButton, Panel, TextLink } from '@/components/app/blocks';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { fitModelDetail, useMyFitModels } from '@/lib/my-fit-models';

type Piece = { name: string; status: string; note: string };

/** The Vigilante demo board (Figma F1), shown when the board is opened from Sam's request. */
const VIGILANTE: Piece[] = [
  { name: 'Chest armor', status: 'Sam is making it', note: 'Black foam with a blue emblem across the chest. It has to bend when I raise my arms.' },
  { name: 'Mask', status: 'Still looking', note: 'A simple black mask, matte, that stays put without glue.' },
  { name: 'Elbow pads', status: "I'm making it", note: 'Black foam with blue accent lines, on elastic straps.' },
  { name: 'Escrima sticks', status: 'Not decided', note: 'Two lightweight sticks with blue grip tape. They need to be convention-safe.' },
  { name: 'Clothing', status: 'Already have it', note: 'A fitted black long-sleeve top and stretch pants underneath everything.' },
];

/**
 * F1 · Look board: everything the look needs, piece by piece.
 * From "New project" (fresh=1) it starts blank, with the name, fit model and pieces typed
 * there; anywhere else it shows the Vigilante demo.
 */
export default function LookBoardScreen() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ fresh?: string; name?: string; model?: string; pieces?: string }>();
  const fresh = params.fresh === '1';
  const { models: fitModels } = useMyFitModels();
  const found = fresh ? fitModels.find((f) => f.id === params.model) : undefined;
  const model = found ? { name: found.name, detail: fitModelDetail(found) } : undefined;

  const [title, setTitle] = useState(fresh ? (params.name ?? '') : 'Vigilante');
  const [pieces, setPieces] = useState<Piece[]>(
    fresh
      ? (params.pieces ?? '')
          .split('|')
          .filter(Boolean)
          .map((name) => ({ name, status: 'Not decided', note: '' }))
      : VIGILANTE,
  );
  const [newPiece, setNewPiece] = useState('');
  // Real photos from the phone, per piece.
  const [pics, setPics] = useState<Record<string, string[]>>({});

  const addPhotos = async (piece: string) => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 10, quality: 0.7 });
    if (!r.canceled) setPics({ ...pics, [piece]: [...(pics[piece] ?? []), ...r.assets.map((a) => a.uri)] });
  };
  const addPiece = () => {
    const n = newPiece.trim();
    if (!n || pieces.some((p) => p.name === n)) return;
    setPieces([...pieces, { name: n, status: 'Not decided', note: '' }]);
    setNewPiece('');
  };
  const setNote = (name: string, note: string) => setPieces(pieces.map((p) => (p.name === name ? { ...p, note } : p)));

  return (
    <AppScreen
      title="Look board"
      tab="projects"
      right={<TextLink label="Share" underline={false} onPress={() => (fresh ? router.push('/market/find-maker') : router.push('/projects/request?maker=sam'))} />}>
      {fresh ? (
        <Input label="Look name" placeholder="e.g. Fairy costume for Halloween" value={title} onChangeText={setTitle} />
      ) : (
        <Txt variant="heading" accessibilityRole="header">
          {title}
        </Txt>
      )}
      <Txt color="inkMuted">
        Everything the look needs, piece by piece. Send it with a request so a maker sees exactly what you mean.
      </Txt>
      <Panel style={styles.fit}>
        <View style={styles.flex}>
          <Txt variant="bodyStrong">{fresh ? (model ? `Fit model · ${model.name}` : 'No fit model yet') : 'Fit model · Marisol'}</Txt>
          <Txt variant="caption" color="inkMuted">
            {fresh ? (model ? model.detail : 'Add one so a maker knows the measurements.') : 'Height 165 · Chest 88 · Waist 72 · Hips 96 cm'}
          </Txt>
        </View>
        <TextLink label={fresh && !model ? 'Choose' : 'Change'} underline={false} href="/fit-models" />
      </Panel>

      {pieces.length === 0 ? (
        <Txt variant="caption" color="inkMuted">
          {"Start with the pieces: wings, mask, armor… Add pictures and notes to each so a maker can see the look."}
        </Txt>
      ) : null}

      {pieces.map((p) => (
        <Panel key={p.name}>
          <View style={styles.head}>
            <Txt variant="headingSmall" style={styles.flex}>
              {p.name}
            </Txt>
            <Tag kind="forSale" label={p.status} />
          </View>
          <View style={styles.pics}>
            {(pics[p.name] ?? []).map((uri, i) => (
              <Image key={uri} source={{ uri }} style={styles.photo} accessibilityLabel={`${p.name}, picture ${i + 1}`} />
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add pictures for ${p.name}`}
              onPress={() => addPhotos(p.name)}
              style={[styles.add, { backgroundColor: c.subtle }]}>
              <Txt variant="headingSmall">+</Txt>
              <Txt variant="caption" color="inkMuted">
                Add
              </Txt>
            </Pressable>
          </View>
          {fresh ? (
            <Input label={`Notes for ${p.name}`} hideLabel placeholder="What should it look like? Anything it has to do?" value={p.note} onChangeText={(t) => setNote(p.name, t)} multiline />
          ) : p.note ? (
            <Txt>{p.note}</Txt>
          ) : null}
          <TextLink label="✎ Sketch and mark up" underline={false} href="/projects/markup" />
        </Panel>
      ))}

      {fresh ? (
        <View style={styles.addRow}>
          <View style={styles.flex}>
            <Input label="Add a piece" hideLabel placeholder="Add a piece, e.g. Wings" value={newPiece} onChangeText={setNewPiece} inputProps={{ onSubmitEditing: addPiece, returnKeyType: 'done' }} />
          </View>
          <Button label="Add" variant="secondary" onPress={addPiece} disabled={!newPiece.trim()} />
        </View>
      ) : (
        <DashedButton label="+ Add a piece" onPress={() => setPieces([...pieces, { name: `New piece ${pieces.length - VIGILANTE.length + 1}`, status: 'Not decided', note: '' }])} />
      )}
      <Button label={fresh ? 'Done' : 'Share with a maker'} block onPress={() => (fresh ? router.back() : router.push('/market/find-maker'))} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fit: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  pics: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  photo: { width: 72, height: 72, borderRadius: radius.medium },
  add: { width: 72, height: 72, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
});
