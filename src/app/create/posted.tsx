import { router, useLocalSearchParams } from 'expo-router';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { Thumb } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Button } from '@/components/ds/controls';
import { DsScreen } from '@/components/ds/screen';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { photos } from '@/data/hallola';
import { getLastPost } from '@/lib/last-post';
import { useMyTutorials } from '@/lib/my-tutorials';
import { useMyProfile } from '@/lib/my-profile';

type Kind = {
  title: string;
  body: string;
  item: { label: string; image?: ImageSourcePropType; title: string; meta: string };
  view: string;
  href: '/profile' | '/market' | '/projects/tutorial';
};

const KINDS: Record<'work' | 'listing' | 'tutorial', Kind> = {
  work: {
    title: 'Your post is live',
    body: "It's on your profile and in your followers' feeds.",
    item: {
      label: 'Your work',
      title: 'Your post',
      meta: 'just now · Work',
    },
    view: 'View on your profile',
    href: '/profile',
  },
  listing: {
    title: 'Your listing is live',
    body: 'People nearby and anyone shipping can find it in the Market.',
    item: { label: 'Materials', image: photos.foamOffcuts, title: 'EVA foam offcuts, 10mm', meta: 'Swap · pickup or ship · just now' },
    view: 'View it in the Market',
    href: '/market',
  },
  tutorial: {
    title: 'Your tutorial is live',
    body: 'People who want to learn this will see it in Discover.',
    item: { label: 'Tutorial', title: 'Your tutorial’s title', meta: 'Video · steps · level · just now' },
    view: 'View your tutorial',
    href: '/projects/tutorial',
  },
};

/**
 * PC1 · Posted (and PC2 · Listed, PC3 · Tutorial published): a stitched card on satin with the
 * success mark and a preview of what went live, and the next steps at the bottom.
 */
export default function PostedScreen() {
  const { c } = useTheme();
  const { kind = 'work', fresh, id } = useLocalSearchParams<{ kind?: keyof typeof KINDS; fresh?: string; id?: string }>();
  const name = useMyProfile().profile.name?.trim() || null;
  const base = KINDS[kind] ?? KINDS.work;
  // Right after Share work, show what was actually posted: its title and first photo.
  const mine = kind === 'work' && fresh ? getLastPost() : null;
  // After Share a tutorial, show the one just published: its title, steps and level.
  const all = useMyTutorials();
  const latest = all.find((t) => t.id === id) ?? all[0];
  const tut = kind === 'tutorial' && latest ? latest : null;
  const k: Kind = tut
    ? {
        ...base,
        item: {
          label: tut.title,
          image: tut.cover ? { uri: tut.cover } : undefined,
          title: tut.title,
          meta: [tut.video ? 'Video' : null, `${tut.steps.length} ${tut.steps.length === 1 ? 'step' : 'steps'}`, tut.level?.toLowerCase(), 'just now'].filter(Boolean).join(' · '),
        },
      }
    : mine
    ? {
        ...base,
        item: {
          label: mine.title,
          image: mine.photo ? { uri: mine.photo } : undefined,
          title: mine.title,
          meta: `${name ?? 'You'} · just now · Work`,
        },
      }
    : base;
  return (
    <DsScreen fill background={<Texture name="satin" flat style={StyleSheet.absoluteFill} />}>
      <View style={[styles.card, { backgroundColor: c.surface }]}>
        <View pointerEvents="none" style={[styles.stitch, { borderColor: c.selected }]} />
        <View style={[styles.mark, { backgroundColor: c.success }]} accessibilityElementsHidden importantForAccessibility="no">
          <Txt variant="display" style={{ color: c.onStatus }}>
            ✓
          </Txt>
        </View>
        <Txt variant="display" accessibilityRole="header" style={styles.center}>
          {k.title}
        </Txt>
        <Txt color="inkMuted" style={styles.center}>
          {k.body}
        </Txt>
        <View
          style={[styles.preview, { backgroundColor: c.surface, borderColor: c.border }]}
          accessible
          accessibilityLabel={`${k.item.title}. ${k.item.meta}`}>
          {k.item.image ? (
            <Image source={k.item.image} style={[styles.thumb, { backgroundColor: c.subtle }]} resizeMode="cover" />
          ) : kind === 'tutorial' ? (
            // A tutorial's cover is its video, so the box stays plain rather than labelled.
            <View style={[styles.thumb, { backgroundColor: c.subtle }]} />
          ) : (
            <Thumb label={k.item.label} size={72} />
          )}
          <View style={styles.previewText}>
            <Txt variant="bodyStrong">{k.item.title}</Txt>
            <Txt variant="caption" color="inkMuted">
              {k.item.meta}
            </Txt>
          </View>
        </View>
      </View>

      <View style={styles.spacer} />

      <Button
        label={k.view}
        block
        // After publishing, open the tutorial itself.
        onPress={() => (tut ? router.navigate({ pathname: '/tutorials/[id]', params: { id: tut.id } }) : router.navigate(k.href))}
      />
      <Button label="Go to Discover" variant="secondary" block onPress={() => router.navigate('/discover')} />
      {kind !== 'work' ? (
        <Button label="Back to your profile" variant="secondary" block onPress={() => router.navigate('/profile')} />
      ) : null}
      <Button label="Share something else" variant="link" block onPress={() => router.navigate('/create')} />
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 74,
    borderRadius: 16,
    // Room for the preview's one-line meta ("Video · steps · level · just now").
    paddingHorizontal: space[16],
    paddingVertical: 28,
    gap: space[12],
    alignItems: 'center',
    overflow: 'hidden',
  },
  stitch: {
    position: 'absolute',
    top: 6,
    left: 6,
    right: 6,
    bottom: 6,
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderRadius: 8,
  },
  mark: { width: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  preview: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    padding: space[12],
    borderRadius: radius.large,
    borderWidth: borderWidth.default,
  },
  thumb: { width: 72, height: 72, borderRadius: radius.medium },
  previewText: { flex: 1, gap: 2 },
  spacer: { flex: 1, minHeight: space[24] },
});
