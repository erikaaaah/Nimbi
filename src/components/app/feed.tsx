import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Tag } from '@/components/ds/controls';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { type Post } from '@/data/hallola';

import { Byline, Thumb } from './blocks';

/** A post in the Discover feed. The whole card opens the post. */
export function PostCard({ post }: { post: Post }) {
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
        { backgroundColor: c.surface, borderColor: state === 'hover' || state === 'pressed' ? c.inkMuted : c.border },
      ]}>
      <View style={styles.head}>
        <Byline person={post.author} detail={post.meta} />
      </View>
      <Thumb image={post.image} label={post.imageLabel} height={post.image ? 320 : 220} style={styles.image} />
      <View style={styles.body}>
        {post.kind ? <Tag kind="forSale" label={post.kind} /> : null}
        <Txt>{post.blurb}</Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.large, borderWidth: borderWidth.default, overflow: 'hidden' },
  head: { padding: space[12] },
  image: { borderRadius: 0 },
  body: { padding: space[12], gap: space[8], alignItems: 'flex-start' },
});
