import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { FieldLabel } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ds/controls';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { lookBoards } from '@/data/hallola';
import { useMyProjects } from '@/lib/my-projects';
import { addSave, removeSave, SHELF_NAME, useSaves, type Save } from '@/lib/saves';

/** The projects you can save to: yours, or the demo family's look boards when logged out. */
export function useSaveProjects(signedIn: boolean) {
  const mine = useMyProjects();
  return signedIn
    ? mine.projects.map((p) => ({ id: p.id, name: p.name }))
    : lookBoards.map((b) => ({ id: b.id, name: b.title.split(' · ')[0] }));
}

/** "Love and Fairy wings": where a post is saved, for the line under the Save button. */
export function savedPlaces(saves: Save[]) {
  const order = { love: 0, learn: 1, project: 2 };
  const names = [...saves].sort((a, b) => order[a.place] - order[b.place]).map((s) => (s.place === 'project' ? (s.projectName ?? 'a project') : SHELF_NAME[s.place]));
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Save to…: your collection (Love, Learn) or a project's look board. Any number at once. */
export function SaveSheet({ postId, visible, onClose }: { postId: string; visible: boolean; onClose: () => void }) {
  const saves = useSaves();
  const projects = useSaveProjects(saves.signedIn);
  const here = saves.saves.filter((s) => s.postId === postId);
  const has = (place: Save['place'], projectId?: string) => here.some((s) => s.place === place && (place !== 'project' || s.projectId === projectId));

  const toggle = (place: Save['place'], project?: { id: string; name: string }) =>
    has(place, project?.id) ? removeSave(postId, place, project?.id) : addSave(postId, place, project);

  const newProject = () => {
    onClose();
    // The new project starts with this post on its look board.
    router.push({ pathname: '/create/start-project', params: { inspiration: postId } });
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="Save to…" footer={<Button label="Done" block style={styles.flex} onPress={onClose} />}>
      {saves.notSetUp ? (
        <Txt variant="caption" color="inkMuted">
          Saving isn’t switched on yet. (Run the saves setup in Supabase.)
        </Txt>
      ) : null}
      {saves.problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {saves.problem}
        </Txt>
      ) : null}

      <FieldLabel>Your collection</FieldLabel>
      <Choice label="Love" hint="Inspiration you want to keep" on={has('love')} onPress={() => toggle('love')} />
      <Choice label="Learn" hint="Something to make yourself someday" on={has('learn')} onPress={() => toggle('learn')} />

      <FieldLabel>A project</FieldLabel>
      {projects.map((p) => (
        <Choice key={p.id} label={p.name} hint="Adds it to the look board" on={has('project', p.id)} onPress={() => toggle('project', p)} />
      ))}
      {projects.length === 0 ? (
        <Txt variant="caption" color="inkMuted">
          No projects yet.
        </Txt>
      ) : null}
      <Choice label="+ New project" onPress={newProject} />

      <Txt variant="caption" color="inkMuted">
        {saves.signedIn ? 'Only you see what you save.' : 'Log in to keep what you save. Until then it’s gone when the app closes.'}
      </Txt>
    </Sheet>
  );
}

/** A row you tick. Without `on` it's a plain action row. */
function Choice({ label, hint, on, onPress }: { label: string; hint?: string; on?: boolean; onPress: () => void }) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  const tickable = on !== undefined;
  return (
    <Pressable
      accessibilityRole={tickable ? 'checkbox' : 'button'}
      accessibilityState={tickable ? { checked: on } : undefined}
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      {...handlers}
      style={[
        styles.choice,
        {
          backgroundColor: state === 'pressed' ? c.subtle : c.surface,
          borderColor: on ? c.ink : state === 'hover' ? c.inkMuted : c.border,
          borderWidth: on ? borderWidth.strong : borderWidth.default,
        },
      ]}>
      <View style={styles.flex}>
        <Txt variant="bodyStrong">{label}</Txt>
        {hint ? (
          <Txt variant="caption" color="inkMuted">
            {hint}
          </Txt>
        ) : null}
      </View>
      {tickable ? (
        <View style={[styles.box, { borderColor: on ? c.ink : c.border, backgroundColor: on ? c.ink : 'transparent' }]}>
          {on ? (
            <Txt variant="caption" style={{ color: c.surface }}>
              ✓
            </Txt>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[12], borderRadius: radius.medium },
  box: { width: 24, height: 24, borderRadius: radius.small, borderWidth: borderWidth.strong, alignItems: 'center', justifyContent: 'center' },
});
