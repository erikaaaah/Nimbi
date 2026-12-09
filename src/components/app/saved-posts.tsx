import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FieldLabel, ListRow, TextLink, Thumb } from '@/components/app/blocks';
import { useSaveProjects } from '@/components/app/save-sheet';
import { Sheet } from '@/components/app/sheet';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { posts } from '@/data/hallola';
import { addSave, removeSave, useSaves, type SavePlace } from '@/lib/saves';

/** Where these saved posts live: a shelf in your collection, or a project's look board. */
export type SavedIn = { place: SavePlace; projectId?: string; name: string };

/**
 * A grid of saved posts. Tapping one opens the post. With `from`, pressing and holding one opens
 * a sheet to move it to Love or Learn, add it to a project, or remove it from here, so a shelf can
 * be tidied without opening each post. Screen readers get the same choices as actions on each post.
 */
export function SavedPosts({ postIds, empty, from }: { postIds: string[]; empty: string; from?: SavedIn }) {
  const [holding, setHolding] = useState<string | null>(null);
  // Add to a project: the sheet swaps to your projects (with none, it goes straight to New project).
  const [choosingProject, setChoosingProject] = useState(false);
  const { signedIn } = useSaves();
  const projects = useSaveProjects(signedIn).filter((p) => !(from?.place === 'project' && p.id === from.projectId));
  const found = postIds.map((id) => posts.find((p) => p.id === id)).filter((p) => !!p);
  const held = found.find((p) => p.id === holding);

  // Somewhere else to put it: the other shelf (or both, from a look board).
  const shelves = (['love', 'learn'] as const).filter((s) => s !== from?.place).map((s) => ({ place: s, name: s === 'love' ? 'Love' : 'Learn' }));

  const remove = (postId: string) => {
    if (from) removeSave(postId, from.place, from.projectId);
  };
  const close = () => {
    setHolding(null);
    setChoosingProject(false);
  };
  const moveTo = async (postId: string, place: SavePlace) => {
    close();
    if (await addSave(postId, place)) remove(postId);
  };
  // Adding to a project keeps it here too: the project gets it as inspiration for the look.
  const addToProject = (postId: string, project: { id: string; name: string }) => {
    close();
    addSave(postId, 'project', project);
  };
  const newProject = (postId: string) => {
    close();
    router.push({ pathname: '/create/start-project', params: { inspiration: postId } });
  };

  if (!found.length) {
    return empty ? (
      <Txt variant="caption" color="inkMuted">
        {empty}
      </Txt>
    ) : null;
  }
  return (
    <>
      <View style={styles.grid}>
        {found.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={p.title}
            accessibilityHint={from ? `Opens the post. Press and hold to move it, add it to a project, or remove it from ${from.name}.` : 'Opens the post'}
            accessibilityActions={
              from
                ? [...shelves.map((s) => ({ name: `move-${s.place}`, label: `Move to ${s.name}` })), { name: 'remove', label: `Remove from ${from.name}` }]
                : undefined
            }
            onAccessibilityAction={(e) => {
              const action = e.nativeEvent.actionName;
              if (action === 'remove') remove(p.id);
              else if (action.startsWith('move-')) moveTo(p.id, action.slice(5) as SavePlace);
            }}
            onPress={() => router.push({ pathname: '/discover/post/[id]', params: { id: p.id } })}
            onLongPress={from ? () => setHolding(p.id) : undefined}
            delayLongPress={400}
            style={styles.cell}>
            <Thumb label={p.imageLabel} image={p.image} height={120} />
            <Txt variant="caption" numberOfLines={1}>
              {p.title}
            </Txt>
          </Pressable>
        ))}
      </View>
      {from ? (
        <Sheet visible={!!held} onClose={close} title={held?.title} center>
          {choosingProject ? (
            <View>
              <FieldLabel>Add to a project</FieldLabel>
              {projects.map((p) => (
                <ListRow key={p.id} label={p.name} onPress={() => held && addToProject(held.id, p)} />
              ))}
              <ListRow label="+ New project" onPress={() => held && newProject(held.id)} />
            </View>
          ) : (
            <>
              <View>
                {shelves.map((s) => (
                  <ListRow key={s.place} label={`Move to ${s.name}`} onPress={() => held && moveTo(held.id, s.place)} />
                ))}
                <ListRow
                  label="Add to a project"
                  onPress={() => {
                    if (!held) return;
                    if (projects.length) setChoosingProject(true);
                    else newProject(held.id);
                  }}
                />
              </View>
              <ListRow
                label={`Remove from ${from.name}`}
                danger
                onPress={() => {
                  if (held) remove(held.id);
                  close();
                }}
              />
            </>
          )}
          <TextLink center label={choosingProject ? 'Back' : 'Cancel'} onPress={() => (choosingProject ? setChoosingProject(false) : close())} />
        </Sheet>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  cell: { width: '48.5%', gap: space[4] },
});
