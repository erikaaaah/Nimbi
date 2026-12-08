import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { type Post } from '@/data/hallola';

import { Byline, Thumb } from './blocks';

/**
 * A post in the Discover feed (Figma Post card): maker header, the photo edge to edge, and the
 * caption. `lead` is the first post, shown with a tall photo. The whole card opens the post.
 */
export function PostCard({ post, lead }: { post: Post; lead?: boolean }) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${post.title}, by ${post.author}. ${post.blurb}`}
      onPress={() => router.push({ pathname: '/discover/post/[id]', params: { id: post.id } })}
      {...handlers}
      style={[
        styles.card,
        { backgroundColor: state === 'pressed' ? c.subtle : c.background, borderColor: state === 'hover' || state === 'pressed' ? c.inkMuted : c.border },
      ]}>
      <View style={styles.head}>
        <Byline person={post.author} detail={post.meta} size={40} />
      </View>
      <Thumb image={post.image} label={post.imageLabel} height={lead ? 522 : 220} fit={{ min: 0.8, max: 1.91 }} style={styles.image} />
      <View style={styles.body}>
        <Txt variant="caption">{post.blurb}</Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.medium + 2, borderWidth: borderWidth.default, overflow: 'hidden', paddingTop: space[12], paddingBottom: space[16], gap: 10 },
  head: { paddingHorizontal: space[12] },
  image: { borderRadius: 0 },
  body: { paddingHorizontal: space[12], paddingBottom: space[4] },
});
