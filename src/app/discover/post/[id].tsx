import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, Panel, Thumb } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { people, postById, postDetail } from '@/data/hallola';

/** D2 · Post detail (also D2b, D2m, D2o): the piece, what it's made of, how, and how to get one. */
export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = postById(id);
  const [saved, setSaved] = useState(false);
  const maker = people[post.author].name.split(' ')[0];

  return (
    <AppScreen title="Post" tab="discover">
      <Byline
        person={post.author}
        detail={postDetail(post)}
        onPress={() => router.push({ pathname: '/profile/maker/[id]', params: { id: post.author } })}
      />
      <Thumb image={post.image} label={post.imageLabel} height={post.image ? 440 : 300} fit={{ min: 0.66, max: 2 }} />
      {post.credit ? (
        <Txt variant="caption" color="inkMuted">
          {post.credit}
        </Txt>
      ) : null}

      <View style={styles.head}>
        {post.kind ? <Tag kind="forSale" label={post.kind} /> : null}
        <Txt variant="headingSmall" accessibilityRole="header">
          {post.title}
        </Txt>
      </View>
      {post.note ? (
        <Panel tone="note">
          <Txt variant="caption">{post.note}</Txt>
        </Panel>
      ) : null}
      <Txt>{post.description}</Txt>

      <List title="Materials" items={post.materials} />
      <List title="How it's made" items={post.steps} numbered />
      <List title="Tools" items={post.tools} />
      {post.time ? (
        <View style={styles.section}>
          <Txt variant="bodyStrong" accessibilityRole="header">
            Time
          </Txt>
          <Txt>{post.time}</Txt>
        </View>
      ) : null}

      <Button
        label="Commission something like this"
        block
        onPress={() => router.push({ pathname: '/projects/request', params: { maker: post.author } })}
      />
      <View style={styles.row}>
        <Button
          label="Ask how"
          variant="secondary"
          block
          style={styles.flex}
          accessibilityLabel={`Ask ${maker} how it's made`}
          onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${post.author}` } })}
        />
        <Button
          label={saved ? 'Saved' : 'Save'}
          variant="secondary"
          block
          style={styles.flex}
          onPress={() => setSaved(!saved)}
        />
      </View>
      <Txt variant="caption" color="inkMuted" style={styles.center}>
        {`${post.comments} comments`}
      </Txt>
    </AppScreen>
  );
}

function List({ title, items, numbered }: { title: string; items: string[]; numbered?: boolean }) {
  if (items.length === 0) return null;
  return (
    <View style={styles.section}>
      <Txt variant="bodyStrong" accessibilityRole="header">
        {title}
      </Txt>
      {items.map((it, i) => (
        <Txt key={it}>{numbered ? `${i + 1}. ${it}` : `• ${it}`}</Txt>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { gap: space[8], alignItems: 'flex-start' },
  section: { gap: space[4] },
  row: { flexDirection: 'row', gap: space[12] },
  center: { textAlign: 'center' },
});
