import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen, HeaderIcons } from '@/components/app/app-screen';
import { ListingRow } from '@/components/app/blocks';
import { PostCard } from '@/components/app/feed';
import { WorkWithMakerSheet } from '@/components/app/work-with-maker';
import { Button, Tag } from '@/components/ds/controls';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, space } from '@/constants/tokens';
import { nearYou, photos, posts } from '@/data/hallola';
import { hasPicks, rankForYou, tutorialFirst } from '@/lib/for-you';
import { useMyProfile } from '@/lib/my-profile';

/**
 * D1 · Discover (Figma v3): "For you", the lead post, what's new near you, a tutorial, then
 * the rest of the feed. Filters live in Search (D3), reached from the top bar.
 */
export default function DiscoverScreen() {
  const { signedIn, profile } = useMyProfile();
  const visible = posts.filter((p) => !p.demoOnly);
  // Signed in with styles, goals or skills picked: your own For you. Otherwise Figma D1's order:
  // Rosa's petal wings lead, then the owl mask after the tutorial, then everything else.
  const personal = signedIn === true && hasPicks(profile);
  const ranked = personal ? rankForYou(visible, profile) : null;
  const figmaLead = visible.find((p) => p.id === 'owl-wings') ?? visible[0];
  const owl = visible.find((p) => p.id === 'owl-mask');
  const lead = ranked ? ranked[0] : figmaLead;
  const rest = ranked ? ranked.slice(1) : [...(owl ? [owl] : []), ...visible.filter((p) => p !== figmaLead && p !== owl)];
  const tutorialUp = personal && tutorialFirst(profile);
  const listing = nearYou.find((n) => n.tag !== 'Tutorial');
  const tutorial = nearYou.find((n) => n.tag === 'Tutorial');
  const [working, setWorking] = useState(false);

  return (
    <AppScreen title="Discover" tab="discover" home right={<HeaderIcons />}>
      <Stack.Screen options={{ animation: 'none' }} />

      <View style={styles.header}>
        <Txt variant="headingSmall" accessibilityRole="header">
          For you
        </Txt>
        <Txt variant="caption" color="inkMuted">
          Picked from your styles, crafts and the makers you follow
        </Txt>
      </View>

      <Button label="Work with a maker" variant="secondary" block onPress={() => setWorking(true)} />

      <PostCard post={lead} lead />

      {tutorialUp && tutorial ? <TutorialCard title={tutorial.title} meta={tutorial.meta} /> : null}

      {listing ? <NewNearYou listing={listing} /> : null}

      {!tutorialUp && tutorial ? <TutorialCard title={tutorial.title} meta={tutorial.meta} /> : null}

      {rest.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}

      <WorkWithMakerSheet visible={working} onClose={() => setWorking(false)} />
    </AppScreen>
  );
}

function NewNearYou({ listing }: { listing: (typeof nearYou)[number] }) {
  const { c } = useTheme();
  return (
    <View style={[styles.panel, { borderColor: c.border }]}>
      <Txt variant="caption" color="inkMuted" style={styles.medium}>
        New near you
      </Txt>
      <ListingRow
        image={photos.foamOffcuts}
        imageLabel={listing.label}
        tag={listing.tag}
        title={listing.title}
        meta={listing.meta}
        fact={listing.fact}
        href="/market/listing/foam-offcuts"
      />
    </View>
  );
}

function TutorialCard({ title, meta }: { title: string; meta: string }) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Tutorial. ${title}. ${meta}`}
      onPress={() => router.push('/projects/tutorial')}
      {...handlers}
      style={[
        styles.tutorial,
        {
          backgroundColor: state === 'pressed' ? c.subtle : c.surface,
          borderColor: state === 'hover' ? c.inkMuted : c.border,
        },
      ]}>
      <View style={styles.tags}>
        <Tag kind="commission" label="Tutorial" />
        <Txt variant="caption" color="inkMuted">
          {meta}
        </Txt>
      </View>
      <Txt variant="bodyStrong">{title}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { gap: 2, paddingTop: space[4] },
  medium: { fontFamily: font.textMedium },
  panel: { borderWidth: borderWidth.default, borderRadius: 12, padding: space[16], gap: space[8] },
  tutorial: { borderWidth: borderWidth.default, borderRadius: radius.large, padding: space[16], gap: space[8] },
  tags: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
});
