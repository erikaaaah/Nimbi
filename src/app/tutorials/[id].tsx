import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, Panel, TextLink } from '@/components/app/blocks';
import { VideoTile } from '@/components/app/video-tile';
import { Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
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
      <VideoTile video={t.video} label="No video" height={220} />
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
});
