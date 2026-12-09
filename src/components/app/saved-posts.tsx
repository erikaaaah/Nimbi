import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Thumb } from '@/components/app/blocks';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { posts } from '@/data/hallola';

/** A grid of saved posts. Each opens the post. */
export function SavedPosts({ postIds, empty }: { postIds: string[]; empty: string }) {
  const found = postIds.map((id) => posts.find((p) => p.id === id)).filter((p) => !!p);
  if (!found.length) {
    return (
      <Txt variant="caption" color="inkMuted">
        {empty}
      </Txt>
    );
  }
  return (
    <View style={styles.grid}>
      {found.map((p) => (
        <Pressable
          key={p.id}
          accessibilityRole="button"
          accessibilityLabel={p.title}
          onPress={() => router.push({ pathname: '/discover/post/[id]', params: { id: p.id } })}
          style={styles.cell}>
          <Thumb label={p.imageLabel} image={p.image} height={120} />
          <Txt variant="caption" numberOfLines={1}>
            {p.title}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  cell: { width: '48.5%', gap: space[4] },
});
