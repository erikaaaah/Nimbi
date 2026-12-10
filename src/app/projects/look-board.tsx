import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, DashedButton, FieldLabel, Panel, TextLink } from '@/components/app/blocks';
import { FitModelPicker } from '@/components/app/fit-model-picker';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { PieceHowSheet } from '@/components/app/piece-how';
import { Sheet } from '@/components/app/sheet';
import { SavedPosts } from '@/components/app/saved-posts';
import { VoiceNotes, type VoiceNote } from '@/components/app/voice-notes';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { people, type PersonId } from '@/data/hallola';
import { fitModelDetail, useMyFitModels } from '@/lib/my-fit-models';
import { markUp, useMarked } from '@/lib/markup';
import { deleteProject, getDraftBoard, keepFile, pickDraftWho, setDraftBoard, updateProject, useMyProjects, type MyProject, type ProjectPiece, type ProjectPieceHow } from '@/lib/my-projects';
import { useSaves } from '@/lib/saves';

type Piece = { name: string; status: string; note: string; with?: string[] };

/** Mia's fairy wings board (Figma F1), shown when the board is opened from Rosa's request. */
const FAIRY_WINGS: Piece[] = [
  { name: 'Wings', status: 'Rosa is making it', note: 'Light green and see-through, like a dragonfly. Elastic straps so Mia can put them on herself.' },
  { name: 'Clothing', status: 'Already have it', note: 'A green leotard and tights she already has, worn under the wings.' },
];

/** How you'll get a piece (chosen on New project), as the board's tag says it. */
const HOW_LABEL: Record<ProjectPieceHow, string> = {
  Commission: 'Commissioning it',
  Me: 'Making it myself',
  Buy: 'Buying it',
  Swap: 'Swapping for it',
  Collaborate: 'Making it together',
  'Not decided': 'Not decided',
};
const HOW_LABEL_TO_HOW: Record<string, ProjectPieceHow> = Object.fromEntries(Object.entries(HOW_LABEL).map(([how, label]) => [label, how as ProjectPieceHow]));
const toBoard = (p: ProjectPiece): Piece => ({ name: p.name, status: HOW_LABEL[p.how] ?? 'Not decided', note: p.note ?? '', with: p.with });
function byPiece<K extends 'photos' | 'voices'>(pieces: ProjectPiece[] | undefined, key: K) {
  const out: Record<string, NonNullable<ProjectPiece[K]>> = {};
  pieces?.forEach((p) => {
    const v = p[key];
    if (v?.length) out[p.name] = v as NonNullable<ProjectPiece[K]>;
  });
  return out;
}

/**
 * F1 · Look board: everything the look needs, piece by piece.
 * From "New project" (fresh=1) it starts blank, with the name, fit model and pieces typed
 * there; anywhere else it shows Mia's fairy wings board.
 */
export default function LookBoardScreen() {
  // One of your projects (from Projects): wait for what's saved on it, then open the board on it.
  const { project } = useLocalSearchParams<{ project?: string }>();
  const { ready, projects } = useMyProjects();
  if (project && !ready) return <AppScreen title="Look board" tab="projects">{null}</AppScreen>;
  return <LookBoard saved={project ? projects.find((p) => p.id === project) : undefined} />;
}

function LookBoard({ saved }: { saved?: MyProject }) {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ fresh?: string; name?: string; model?: string; pieces?: string; project?: string }>();
  const fresh = params.fresh === '1';
  const { models: fitModels } = useMyFitModels();
  // Who wears it: chosen on New project, or here with Choose / Change (it stays on this board).
  const [modelId, setModelId] = useState<string | undefined>(fresh ? saved?.who || params.model || undefined : undefined);
  const [picking, setPicking] = useState(false);
  const found = modelId ? fitModels.find((f) => f.id === modelId) : undefined;
  const model = found ? { name: found.name, detail: fitModelDetail(found) } : undefined;
  const pick = (id: string) => {
    setModelId(id);
    if (params.project) updateProject(params.project, { who: id });
    else if (fresh) pickDraftWho(id);
  };

  // A board opened from New project starts from that form's draft (pieces, notes, pictures).
  const draft = saved ?? (fresh && !params.project ? getDraftBoard() : null);
  const [title, setTitle] = useState(fresh ? (draft?.name ?? params.name ?? '') : 'Fairy wings');
  const [pieces, setPieces] = useState<Piece[]>(
    draft
      ? draft.pieces.map(toBoard)
      : fresh
        ? (params.pieces ?? '')
            .split('|')
            .filter(Boolean)
            .map((name) => ({ name, status: 'Not decided', note: '' }))
        : FAIRY_WINGS,
  );
  const [newPiece, setNewPiece] = useState('');
  // Posts saved to this project from Discover (Save → A project).
  const projectId = fresh ? params.project : 'fairy-wings';
  const fromDiscover = useSaves().saves.filter((s) => s.place === 'project' && !!projectId && s.projectId === projectId);
  // Real photos from the phone, per piece.
  const [pics, setPics] = useState<Record<string, string[]>>(() => byPiece(draft?.pieces, 'photos'));

  // Voice notes, per piece, for when talking is easier than typing.
  const [voices, setVoices] = useState<Record<string, VoiceNote[]>>(() => byPiece(draft?.pieces, 'voices'));

  // Every change is saved: to your project, or back to the New project form. Not on opening,
  // when nothing has changed yet. The line by Done says whether it worked.
  // Delete project, at the bottom of one of your projects. Asks first.
  const [deleting, setDeleting] = useState(false);
  const removeProject = async () => {
    setDeleting(false);
    if (params.project) await deleteProject(params.project);
    if (router.canGoBack()) router.back();
    else router.replace('/projects');
  };

  const opened = useRef(true);
  const [saving, setSaving] = useState<'saved' | 'failed' | null>(null);
  useEffect(() => {
    if (!fresh) return;
    if (opened.current) {
      opened.current = false;
      return;
    }
    const out: ProjectPiece[] = pieces.map((p) => ({
      name: p.name,
      how: (HOW_LABEL_TO_HOW[p.status] ?? 'Not decided') as ProjectPieceHow,
      note: p.note || undefined,
      photos: pics[p.name]?.length ? pics[p.name] : undefined,
      voices: voices[p.name]?.length ? voices[p.name] : undefined,
      with: p.with?.length ? p.with : undefined,
    }));
    if (params.project)
      updateProject(params.project, { name: title.trim() || saved?.name || 'Untitled look', pieces: out }).then(
        () => setSaving('saved'),
        () => setSaving('failed'),
      );
    else setDraftBoard({ name: title, pieces: out });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- save when what's on the board changes
  }, [fresh, pieces, pics, voices, title, params.project]);
  // Add → Take a photo or Choose from your photos, for the piece whose Add was tapped.
  const adding = useRef('');
  const picker = usePhotoPicker({
    title: 'Add pictures',
    multiple: true,
    onPicked: (uris) => setPics((all) => ({ ...all, [adding.current]: [...(all[adding.current] ?? []), ...uris.map(keepFile)] })),
  });
  // Finished photos: once the look is done, photos of it go at the top of the board.
  const finished = saved?.finished;
  const setFinished = (photos: string[]) =>
    params.project && updateProject(params.project, { finished: photos.length ? { photos, at: finished?.at ?? new Date().toISOString() } : undefined });
  const finishedPicker = usePhotoPicker({
    title: 'Add a finished photo',
    multiple: true,
    onPicked: (uris) => setFinished([...(finished?.photos ?? []), ...uris.map(keepFile)]),
  });
  const addPhotos = (piece: string) => {
    adding.current = piece;
    picker.open();
  };
  const [choosing, setChoosing] = useState<string | null>(null);
  // Remove piece asks first: its pictures, notes and voice notes go with it.
  const [removing, setRemoving] = useState<string | null>(null);
  const removePiece = (name: string) => {
    setPieces((all) => all.filter((x) => x.name !== name));
    setPics(({ [name]: _gone, ...rest }) => rest);
    setVoices(({ [name]: _gone, ...rest }) => rest);
    setRemoving(null);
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
      right={<TextLink label="Share" underline={false} onPress={() => (fresh ? router.push('/market/find-maker') : router.push('/projects/request?maker=rosa'))} />}>
      {fresh ? (
        <Input label="Look name" placeholder="Name your look" value={title} onChangeText={setTitle} />
      ) : (
        <Txt variant="heading" accessibilityRole="header">
          {title}
        </Txt>
      )}
      {finished ? (
        <Panel>
          <View style={styles.head}>
            <Txt variant="headingSmall" style={styles.flex}>
              The finished look
            </Txt>
            <Tag kind="done" label={`Finished · ${new Date(finished.at).toLocaleDateString([], { month: 'short', day: 'numeric' })}`} />
          </View>
          {finished.photos.map((uri, i) => (
            <View key={uri}>
              <Image source={{ uri }} style={styles.finishedPhoto} resizeMode="cover" accessibilityLabel={`Finished photo ${i + 1}`} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Delete finished photo ${i + 1}`}
                onPress={() => setFinished(finished.photos.filter((u) => u !== uri))}
                hitSlop={8}
                style={[styles.delete, styles.finishedDelete, { backgroundColor: c.ink }]}>
                <Txt variant="caption" style={{ color: c.onInk }}>
                  ✕
                </Txt>
              </Pressable>
            </View>
          ))}
          <TextLink label="+ Add another photo" underline={false} onPress={finishedPicker.open} />
        </Panel>
      ) : (
        <Txt color="inkMuted">
          Everything the look needs, piece by piece. Send it with a request so a maker sees exactly what you mean.
        </Txt>
      )}
      <Panel style={styles.fit}>
        <View style={styles.flex}>
          <Txt variant="bodyStrong">{model ? `Fit model · ${model.name}` : fresh ? 'No fit model yet' : 'Fit model · Mia'}</Txt>
          <Txt variant="caption" color="inkMuted">
            {model ? model.detail : fresh ? 'Add one so a maker knows the measurements.' : 'Child · Height 122 · Chest 62 · Waist 56 cm'}
          </Txt>
        </View>
        <TextLink label={fresh && !model ? 'Choose' : 'Change'} underline={false} onPress={() => setPicking(true)} />
      </Panel>

      {fromDiscover.length ? (
        <View style={styles.saved}>
          <FieldLabel>{`Saved from Discover · ${fromDiscover.length}`}</FieldLabel>
          <SavedPosts
            postIds={fromDiscover.map((s) => s.postId)}
            empty=""
            from={projectId ? { place: 'project', projectId, name: title.trim() || 'this look board' } : undefined}
          />
        </View>
      ) : null}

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
            {fresh ? (
              // Your own board: tap the tag to choose (or change) how you'll get the piece.
              <Pressable accessibilityRole="button" accessibilityLabel={`${p.name}: ${p.status}. Change how you'll get it`} hitSlop={8} onPress={() => setChoosing(p.name)}>
                <Tag kind="forSale" label={`${p.status} ▾`} />
              </Pressable>
            ) : (
              <Tag kind="forSale" label={p.status} />
            )}
          </View>
          {p.with?.length ? (
            // Makers you invited from a chat (⋯ → Invite to collaborate).
            <View style={styles.head}>
              {p.with.map((w) => (
                <Avatar key={w} person={w as PersonId} size={28} />
              ))}
              <Txt variant="caption" color="inkMuted" style={styles.flex}>
                {`Making it with ${p.with.map((w) => people[w as PersonId]?.name ?? w).join(' and ')}`}
              </Txt>
            </View>
          ) : null}
          <View style={styles.pics}>
            {(pics[p.name] ?? []).map((uri, i) => (
              <PiecePhoto
                key={uri}
                uri={uri}
                name={`${p.name}, picture ${i + 1}`}
                onOpen={() => {
                  markUp(p.name, pics[p.name] ?? [], i);
                  router.push('/projects/markup');
                }}
                onDelete={() => setPics((all) => ({ ...all, [p.name]: (all[p.name] ?? []).filter((u) => u !== uri) }))}
              />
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
          <VoiceNotes label={p.name} notes={voices[p.name] ?? []} onChange={(n) => setVoices((all) => ({ ...all, [p.name]: n.map((v) => ({ ...v, uri: keepFile(v.uri) })) }))} />
          <TextLink
            label="✎ Sketch and mark up"
            underline={false}
            onPress={() => {
              // Your pictures for this piece (a blank page if none); Mia's demo board keeps its sketch.
              if (fresh || pics[p.name]?.length) markUp(p.name, pics[p.name] ?? []);
              router.push('/projects/markup');
            }}
          />
          {fresh ? (
            <TextLink label="Remove piece" tone="inkMuted" underline={false} onPress={() => setRemoving(p.name)} />
          ) : null}
        </Panel>
      ))}

      {fresh ? (
        <View style={styles.addRow}>
          <View style={styles.flex}>
            <Input label="Add a piece" hideLabel placeholder="Add a piece" value={newPiece} onChangeText={setNewPiece} inputProps={{ onSubmitEditing: addPiece, returnKeyType: 'done' }} />
          </View>
          <Button label="Add" variant="secondary" onPress={addPiece} disabled={!newPiece.trim()} />
        </View>
      ) : (
        <DashedButton label="+ Add a piece" onPress={() => setPieces([...pieces, { name: `New piece ${pieces.length - FAIRY_WINGS.length + 1}`, status: 'Not decided', note: '' }])} />
      )}
      {saving ? (
        <Txt variant="caption" color={saving === 'failed' ? 'alert' : 'inkMuted'} accessibilityLiveRegion="polite" style={styles.savedLine}>
          {saving === 'failed' ? "Couldn't save that. Check you're still signed in, then try again." : 'Saved to your project'}
        </Txt>
      ) : null}
      {params.project && saved && !finished ? (
        <Panel tone="note">
          <Txt variant="bodyStrong">Finished it?</Txt>
          <Txt variant="caption">Add a photo of the finished look. It goes at the top of this board, and on the project in Projects.</Txt>
          <Button label="Add a finished photo" variant="secondary" small block onPress={finishedPicker.open} />
        </Panel>
      ) : null}
      <Button label={fresh ? 'Done' : 'Share with a maker'} block onPress={() => (fresh ? router.back() : router.push('/market/find-maker'))} />
      {params.project && saved ? (
        <TextLink center label="Delete project" tone="alert" underline={false} onPress={() => setDeleting(true)} />
      ) : null}
      {picker.ui}
      {finishedPicker.ui}
      <FitModelPicker visible={picking} onClose={() => setPicking(false)} onPick={pick} />
      <PieceHowSheet
        piece={choosing}
        onClose={() => setChoosing(null)}
        onPick={(how) => setPieces((all) => all.map((x) => (x.name === choosing ? { ...x, status: HOW_LABEL[how] } : x)))}
      />
      <Sheet
        visible={removing !== null}
        onClose={() => setRemoving(null)}
        center
        title={removing ? `Remove the ${removing.charAt(0).toLowerCase()}${removing.slice(1)}?` : 'Remove this piece?'}
        note="Its pictures, notes and voice notes come off the board too.">
        <Button label="Remove piece" block onPress={() => removing && removePiece(removing)} />
        <TextLink center label="Keep it" onPress={() => setRemoving(null)} />
      </Sheet>
      <Sheet
        visible={deleting}
        onClose={() => setDeleting(false)}
        center
        title={`Delete ${title.trim() || saved?.name || 'this project'}?`}
        note="Its pieces, pictures, notes and voice notes are deleted too. You can't undo this.">
        <Button label="Delete project" block onPress={removeProject} />
        <TextLink center label="Keep it" onPress={() => setDeleting(false)} />
      </Sheet>
    </AppScreen>
  );
}

/** A picture on a piece: tap to mark it up, ✕ to delete it. A ✎ shows once it has marks. */
function PiecePhoto({ uri, name, onOpen, onDelete }: { uri: string; name: string; onOpen: () => void; onDelete: () => void }) {
  const { c } = useTheme();
  const marked = useMarked(uri);
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel={name} accessibilityHint="Opens it to sketch and mark up" onPress={onOpen}>
        <Image source={{ uri }} style={styles.photo} />
        {marked ? (
          <View style={[styles.marked, { backgroundColor: c.accent }]}>
            <Txt variant="caption" style={{ color: c.onAccent }}>
              ✎
            </Txt>
          </View>
        ) : null}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${name}`}
        onPress={onDelete}
        hitSlop={8}
        style={[styles.delete, { backgroundColor: c.ink }]}>
        <Txt variant="caption" style={{ color: c.onInk }}>
          ✕
        </Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  savedLine: { textAlign: 'center' },
  flex: { flex: 1 },
  fit: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  pics: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  photo: { width: 72, height: 72, borderRadius: radius.medium },
  finishedDelete: { top: space[8], right: space[8] },
  finishedPhoto: { width: '100%', aspectRatio: 4 / 5, borderRadius: radius.medium },
  delete: { position: 'absolute', top: -6, right: -6, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  marked: { position: 'absolute', bottom: 4, left: 4, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  add: { width: 72, height: 72, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  saved: { gap: space[8] },
});
