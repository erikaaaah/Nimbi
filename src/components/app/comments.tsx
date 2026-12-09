import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar, TextLink } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, space } from '@/constants/tokens';
import type { PersonId } from '@/data/hallola';
import { sampleComments } from '@/data/sample-comments';
import { useComments, type PostComment } from '@/lib/comments';
import { useMyProfile } from '@/lib/my-profile';

/** The comments under a post: the sample ones, then everyone's real ones, and a box to add yours. */
export function Comments({ postId, author }: { postId: string; author: PersonId }) {
  const { c } = useTheme();
  const real = useComments(postId);
  const me = useMyProfile();
  const [text, setText] = useState('');
  const all = [...sampleComments(postId, author), ...real.comments];
  const myName = me.profile.name?.trim() || me.email?.split('@')[0] || 'Someone';

  const send = async () => {
    if (await real.post(text, myName)) setText('');
  };

  return (
    <View style={[styles.wrap, { borderTopColor: c.border }]}>
      <Txt variant="bodyStrong" accessibilityRole="header">
        {`Comments · ${all.length}`}
      </Txt>

      {all.map((comment) => (
        <CommentRow key={comment.id} comment={comment} onDelete={comment.mine ? () => real.remove(comment.id) : undefined} />
      ))}
      {real.loading ? (
        <Txt variant="caption" color="inkMuted">
          Loading comments…
        </Txt>
      ) : null}

      {real.problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {real.problem}
        </Txt>
      ) : null}

      {real.signedIn === false ? (
        <View style={styles.signedOut}>
          <Txt variant="caption" color="inkMuted">
            Log in to read everyone’s comments and add yours.
          </Txt>
          <TextLink label="Log in" onPress={() => router.push('/auth/login')} />
        </View>
      ) : real.notSetUp ? (
        <Txt variant="caption" color="inkMuted">
          Commenting isn’t switched on yet. (Run the comments setup in Supabase.)
        </Txt>
      ) : real.signedIn ? (
        <View style={styles.compose}>
          <Input
            label="Add a comment"
            hideLabel
            placeholder="Add a comment"
            value={text}
            onChangeText={setText}
            multiline
            inputProps={{ maxLength: 1000, accessibilityHint: `Posts as ${myName}` }}
          />
          <Button label={real.posting ? 'Posting…' : 'Post comment'} small disabled={!text.trim() || real.posting} onPress={send} />
        </View>
      ) : null}
    </View>
  );
}

function CommentRow({ comment, onDelete }: { comment: PostComment; onDelete?: () => void }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <View style={styles.row} accessible={!onDelete} accessibilityLabel={`${comment.name}, ${comment.when}: ${comment.body}`}>
      <Avatar person={comment.person} name={comment.name} size={36} />
      <View style={styles.flex}>
        <Txt variant="caption">
          <Txt variant="caption" style={styles.strong}>
            {comment.name}
          </Txt>
          <Txt variant="caption" color="inkMuted">{`  ·  ${comment.when}`}</Txt>
        </Txt>
        <Txt>{comment.body}</Txt>
        {onDelete ? (
          confirming ? (
            <View style={styles.actions}>
              <Txt variant="caption" color="inkMuted">
                Delete your comment?
              </Txt>
              <Pressable accessibilityRole="button" onPress={onDelete} hitSlop={8}>
                <Txt variant="caption" color="alert" style={styles.strong}>
                  Delete
                </Txt>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => setConfirming(false)} hitSlop={8}>
                <Txt variant="caption" style={styles.strong}>
                  Keep
                </Txt>
              </Pressable>
            </View>
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel="Delete your comment" onPress={() => setConfirming(true)} hitSlop={8} style={styles.actions}>
              <Txt variant="caption" color="inkMuted" style={styles.strong}>
                Delete
              </Txt>
            </Pressable>
          )
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  wrap: { gap: space[16], borderTopWidth: borderWidth.default, paddingTop: space[16] },
  row: { flexDirection: 'row', gap: space[12], alignItems: 'flex-start' },
  strong: { fontWeight: '600' },
  actions: { flexDirection: 'row', gap: space[16], paddingTop: space[4] },
  signedOut: { gap: space[8] },
  compose: { gap: space[8] },
});
