import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, ChoiceCard, FieldLabel, Panel, SelectField, TextLink, Thumb } from '@/components/app/blocks';
import { FitModelPicker } from '@/components/app/fit-model-picker';
import { PIECE_HOW, pieceQuestion } from '@/components/app/piece-how';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { Sheet } from '@/components/app/sheet';
import { Button, Input, Tag, type TagKind } from '@/components/ds/controls';
import { Notion } from '@/components/ds/notions';
import { SewingPin } from '@/components/ds/sewing-pin';
import { SEAM_TINT, SeamPanel } from '@/components/app/stitch';
import { Texture } from '@/components/ds/art';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { assetUri } from '@/lib/asset-uri';
import { fitModelDetail, useMyFitModels } from '@/lib/my-fit-models';
import { boughtNote, deals } from '@/data/conversations';
import { money, people, posts } from '@/data/hallola';
import { keepFile, onDraftBoard, onDraftWho, saveProject, setDraftBoard, type ProjectPiece, type ProjectPieceHow } from '@/lib/my-projects';
import { addSave } from '@/lib/saves';

type How = ProjectPieceHow;
const HOW = PIECE_HOW;
const TONE: Record<How, TagKind> = { Commission: 'project', Me: 'new', Buy: 'forSale', Swap: 'forSale', Collaborate: 'project', 'Not decided': 'forSale' };

/** P6 · Start a project, and P6b · How will you get it? (one piece at a time). */
export default function StartProjectScreen() {
  const { c } = useTheme();
  // Started from a post (Save → + New project, or holding a saved post): it comes along as inspiration.
  // Or from Order placed (Add to a project): what you bought comes along as a piece you're buying.
  const { inspiration, bought } = useLocalSearchParams<{ inspiration?: string; bought?: string }>();
  const [inspo, setInspo] = useState(posts.find((p) => p.id === inspiration));
  const [name, setName] = useState('');
  const [who, setWho] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [pieces, setPieces] = useState<ProjectPiece[]>(() => {
    const d = bought ? deals[bought] : undefined;
    if (!d) return [];
    const photo = assetUri(d.image);
    return [{ name: d.title, how: 'Buy', note: boughtNote(d, people[d.seller].name.split(' ')[0], money), photos: photo ? [photo] : undefined }];
  });
  const [newPiece, setNewPiece] = useState('');
  const [choosing, setChoosing] = useState<number | null>(null);
  // The name a piece had when its sheet opened, so clearing the field by accident doesn't lose it.
  const [before, setBefore] = useState('');
  const [renaming, setRenaming] = useState(false);
  const openPiece = (i: number) => {
    setBefore(pieces[i].name);
    setRenaming(false);
    setChoosing(i);
  };
  const closePiece = () => {
    if (choosing !== null) setPieces((all) => all.map((p, i) => (i === choosing ? { ...p, name: p.name.trim() || before } : p)));
    setChoosing(null);
  };
  const [whoOpen, setWhoOpen] = useState(false);
  // A fit model chosen on this project's look board shows here too.
  useEffect(() => onDraftWho(setWho), []);
  // Pieces, notes, pictures and voice notes added on the look board come back here too.
  useEffect(
    () =>
      onDraftBoard((b) => {
        setName(b.name);
        setPieces(b.pieces);
      }),
    [],
  );
  // Starting fresh: no board from an earlier New project.
  useEffect(() => setDraftBoard(null), []);
  const [visibility, setVisibility] = useState<string | null>(null);

  const { models: fitModels } = useMyFitModels();
  const found = fitModels.find((f) => f.id === who);
  const model = found ? { name: found.name, detail: fitModelDetail(found), photo: found.photo } : undefined;
  // + Picture on a piece: take one or choose from your photos. They go on the look board too.
  const addingTo = useRef(-1);
  const picker = usePhotoPicker({
    title: 'Add pictures',
    multiple: true,
    onPicked: (uris) =>
      setPieces((all) => all.map((p, i) => (i === addingTo.current ? { ...p, photos: [...(p.photos ?? []), ...uris.map(keepFile)] } : p))),
  });
  const addPictures = (i: number) => {
    addingTo.current = i;
    picker.open();
  };
  const addPiece = () => {
    const n = newPiece.trim();
    if (!n) return;
    setPieces([...pieces, { name: n, how: 'Not decided' }]);
    setNewPiece('');
  };

  return (
    <AppScreen title="New project" background={<Texture name="linenPale" flat tint={SEAM_TINT.top} style={StyleSheet.absoluteFill} />}>
      {/* A plain photo box with the pin, as on Share work (no stitched border). */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add pictures for the look"
        style={[styles.photos, { backgroundColor: c.subtle }]}
        onPress={() =>
          // A new project starts its own, blank look board: what you've typed so far carries over.
          {
            setDraftBoard({ name, pieces }, false);
            router.push({ pathname: '/projects/look-board', params: { fresh: '1', name: name.trim(), model: who ?? '', pieces: pieces.map((p) => p.name).join('|') } });
          }
        }>
        <Txt color="inkMuted">+ Add pictures for the look</Txt>
        {/* The screen's one pin, level along the empty box's top edge, as on Share work. */}
        <SewingPin size={72} angle={0} style={styles.pin} />
      </Pressable>
      {inspo ? (
        <Panel style={styles.inspo}>
          <Thumb image={inspo.image} label={inspo.imageLabel} size={56} />
          <View style={styles.flex}>
            <Txt variant="caption" color="inkMuted">
              Inspiration
            </Txt>
            <Txt variant="bodyStrong">{inspo.title}</Txt>
            <Txt variant="caption" color="inkMuted">
              Goes on the look board
            </Txt>
          </View>
          <TextLink label="Remove" underline={false} tone="inkMuted" onPress={() => setInspo(undefined)} />
        </Panel>
      ) : null}
      <Input label="Name" value={name} onChangeText={setName} />

      <FieldLabel>Who wears it</FieldLabel>
      <SelectField
        value={model?.name}
        detail={model?.detail}
        person={model?.name}
        photo={model?.photo}
        placeholder="Choose a fit model"
        onPress={() => setWhoOpen(true)}
      />
      <Txt variant="caption" color="inkMuted">
        Pick from your fit models, or leave it open.
      </Txt>

      <Input label="Notes (optional)" value={notes} onChangeText={setNotes} multiline />
      <Txt variant="caption" color="inkMuted">
        {"What it's for, and anything a maker should know."}
      </Txt>

      {/* Two fabrics: the project above, its pieces below the hand-stitched seam. */}
      <SeamPanel>
      <Txt variant="bodyStrong" accessibilityRole="header">
        Pieces · how each one gets made
      </Txt>
      {pieces.length === 0 ? (
        <View style={styles.intro}>
          <Txt variant="caption" color="inkMuted" style={styles.flex}>
            {"Break the costume into pieces: wings, mask, armor… Then choose how you'll get each one."}
          </Txt>
          <Notion name="needle" size={44} />
        </View>
      ) : null}
      {pieces.map((p, i) => (
        <View key={`${p.name}${i}`} style={[styles.piece, { borderColor: c.border, backgroundColor: c.surface }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${p.name}. ${p.how}. Edit`} onPress={() => openPiece(i)} style={styles.pieceTop}>
            <View style={styles.flex}>
              <Txt variant="bodyStrong">{p.name}</Txt>
              <Txt variant="caption" color="inkMuted">
                {p.how === 'Not decided' ? 'Not decided yet · tap to choose or edit' : HOW.find((h) => h.how === p.how)?.detail}
              </Txt>
            </View>
            <Tag kind={TONE[p.how]} label={p.how} />
          </Pressable>
          {/* Pictures and a description of this piece; both go on the look board too. */}
          <View style={styles.pics}>
            {(p.photos ?? []).map((uri, n) => (
              <View key={uri}>
                <Image source={{ uri }} style={styles.pic} accessibilityLabel={`${p.name}, picture ${n + 1}`} />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${p.name}, picture ${n + 1}`}
                  hitSlop={8}
                  onPress={() => setPieces((all) => all.map((x, j) => (j === i ? { ...x, photos: (x.photos ?? []).filter((u) => u !== uri) } : x)))}
                  style={[styles.picDelete, { backgroundColor: c.ink }]}>
                  <Txt variant="caption" style={{ color: c.onInk }}>
                    ✕
                  </Txt>
                </Pressable>
              </View>
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add pictures for ${p.name}`}
              onPress={() => addPictures(i)}
              style={[styles.picAdd, { backgroundColor: c.subtle }]}>
              <Txt variant="headingSmall">+</Txt>
              <Txt variant="caption" color="inkMuted">
                Picture
              </Txt>
            </Pressable>
          </View>
          <Input
            label="Description"
            value={p.note ?? ''}
            onChangeText={(t) => setPieces((all) => all.map((x, j) => (j === i ? { ...x, note: t } : x)))}
            multiline
          />
        </View>
      ))}
      {picker.ui}
      <View style={styles.addRow}>
        <View style={styles.flex}>
          <Input label="+ Add a piece" value={newPiece} onChangeText={setNewPiece} inputProps={{ onSubmitEditing: addPiece, returnKeyType: 'done' }} />
        </View>
        <Button label="Add" variant="secondary" onPress={addPiece} disabled={!newPiece.trim()} />
      </View>

      <FieldLabel>Who can see it</FieldLabel>
      <ChipChoice options={['Only me', 'Makers I send it to', 'Everyone']} value={visibility} onChange={setVisibility} />

      {name.trim() ? null : (
        <Txt variant="caption" color="inkMuted">
          Give it a name at the top to create it.
        </Txt>
      )}
      <Button label="Create project" block disabled={!name.trim()} onPress={async () => {
          const project = await saveProject({ name: name.trim(), who, notes: notes.trim(), pieces, visibility });
          setDraftBoard(null);
          if (inspo) await addSave(inspo.id, 'project', { id: project.id, name: project.name });
          router.replace('/projects');
        }} />
      </SeamPanel>

      <FitModelPicker visible={whoOpen} onClose={() => setWhoOpen(false)} onPick={setWho} />

      <Sheet
        visible={choosing !== null}
        onClose={closePiece}
        center
        // Names the piece you tapped: "How will you get the lantern?" Keeps the name while it slides away.
        title={pieceQuestion(choosing !== null ? pieces[choosing]?.name || before : before)}
        note="You can change your mind any time.">
        <View style={styles.howList}>
          {HOW.map((h) => (
            <ChoiceCard
              key={h.how}
              title={h.title}
              body={h.body}
              onPress={() => {
                if (choosing !== null) setPieces(pieces.map((p, i) => (i === choosing ? { ...p, how: h.how } : p)));
                closePiece();
              }}
            />
          ))}
        </View>
        <TextLink center label="Decide later" onPress={closePiece} />
        {/* Quieter, below the question: fix a typo in the name, or take the piece off the list. */}
        {renaming ? (
          <Input
            label="Piece name"
            value={choosing !== null ? (pieces[choosing]?.name ?? '') : ''}
            onChangeText={(v) => {
              if (choosing !== null) setPieces(pieces.map((p, i) => (i === choosing ? { ...p, name: v } : p)));
            }}
            inputProps={{ returnKeyType: 'done', autoCapitalize: 'sentences', autoFocus: true, onSubmitEditing: () => setRenaming(false) }}
          />
        ) : null}
        <View style={styles.pieceActions}>
          {renaming ? null : <TextLink label="Rename" tone="inkMuted" underline={false} onPress={() => setRenaming(true)} />}
          <TextLink
            label="Remove piece"
            tone="inkMuted"
            underline={false}
            onPress={() => {
              if (choosing !== null) setPieces(pieces.filter((_, i) => i !== choosing));
              setChoosing(null);
            }}
          />
        </View>
      </Sheet>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  howList: { gap: space[8] },
  pieceActions: { flexDirection: 'row', justifyContent: 'center', gap: space[24] },
  flex: { flex: 1 },
  inspo: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  pin: { position: 'absolute', top: -2, right: space[12] },
  photos: { height: 160, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
  intro: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  piece: { gap: space[12], padding: space[12], borderRadius: radius.medium, borderWidth: borderWidth.default },
  pieceTop: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  pics: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  pic: { width: 72, height: 72, borderRadius: radius.medium },
  picDelete: { position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  picAdd: { width: 72, height: 72, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
  addRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space[12] },
});
