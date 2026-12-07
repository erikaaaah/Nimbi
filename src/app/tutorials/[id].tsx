import { router, useLocalSearchParams } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, Panel, TextLink } from '@/components/app/blocks';
import { VideoTile } from '@/components/app/video-tile';
import { Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { useMyTutorials } from '@/lib/my-tutorials';

/** A tutorial you published (P7): its video, steps and what you'll need. */
export default function MyTutorialScreen() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const t = useMyTutorials().find((x) => x.id === id);
  if (!t)
    return (
      <AppScreen title="Tutorial" tab="projects">
        <Txt color="inkMuted">This tutorial isn’t on this phone.</Txt>
      </AppScreen>
    );
  const facts = [t.video ? 'Video' : null, `${t.steps.length} step${t.steps.length === 1 ? '' : 's'}`, t.level?.toLowerCase(), t.time].filter(Boolean).join(' · ');
  return (
    <AppScreen title="Tutorial" tab="projects">
      {fresh ? (
        <Panel tone="note">
          <Txt variant="bodyStrong">Your tutorial is live</Txt>
          <Txt variant="caption" color="inkMuted">
            People can find it in Search under Tutorials.
          </Txt>
        </Panel>
      ) : null}
      {/* The video leads; with no video, the cover photo of the finished piece does. */}
      {t.video || !t.cover ? <VideoTile video={t.video} label="No video" height={220} /> : null}
      {t.cover ? <Image source={{ uri: t.cover }} style={[styles.cover, t.video && styles.coverSmall]} resizeMode="cover" accessibilityLabel="The finished piece" /> : null}
      <Tag kind="forSale" label="Tutorial" />
      <Txt variant="caption" color="inkMuted">
        {facts}
      </Txt>
      <Txt variant="heading" accessibilityRole="header">
        {t.title}
      </Txt>
      {t.need.length ? (
        <>
          <FieldLabel>{"What you'll need"}</FieldLabel>
          <View style={styles.tags}>
            {t.need.map((n) => (
              <Tag key={n} kind="forSale" label={n} />
            ))}
          </View>
        </>
      ) : null}
      <FieldLabel>Steps</FieldLabel>
      {t.steps.map((s, i) => (
        <Panel key={`${i}${s}`} style={styles.step}>
          <Txt variant="bodyStrong">{i + 1}</Txt>
          {t.stepPhotos?.[i] ? (
            <Image source={{ uri: t.stepPhotos[i]! }} style={styles.stepPhoto} resizeMode="cover" accessibilityLabel={`Photo for step ${i + 1}`} />
          ) : null}
          <Txt style={styles.flex}>{s}</Txt>
        </Panel>
      ))}
      <TextLink center label="Find more tutorials ›" underline={false} onPress={() => router.push({ pathname: '/discover/search', params: { scope: 'Tutorials' } })} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  cover: { width: '100%', height: 220, borderRadius: radius.medium },
  coverSmall: { height: 160 },
  stepPhoto: { width: 64, height: 64, borderRadius: radius.medium },
});
