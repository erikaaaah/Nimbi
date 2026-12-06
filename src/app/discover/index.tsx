import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen, HeaderIcons } from '@/components/app/app-screen';
import { ListingRow } from '@/components/app/blocks';
import { PostCard } from '@/components/app/feed';
import { WorkWithMakerSheet } from '@/components/app/work-with-maker';
import { Button, Tag } from '@/components/ds/controls';
import { ChevronRight } from '@/components/ds/icons';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, space } from '@/constants/tokens';
import { nearYou, photos, posts } from '@/data/hallola';

/**
 * D1 · Discover (Figma v3): "For you", the lead post, what's new near you, a tutorial, then
 * the rest of the feed. Filters live in Search (D3), reached from the top bar.
 */
export default function DiscoverScreen() {
  const [lead, ...rest] = posts.filter((p) => !p.demoOnly);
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
      <MarketDoor />

      <PostCard post={lead} lead />

      {listing ? <NewNearYou listing={listing} /> : null}

      {tutorial ? <TutorialCard title={tutorial.title} meta={tutorial.meta} /> : null}

      {rest.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}

      <WorkWithMakerSheet visible={working} onClose={() => setWorking(false)} />
    </AppScreen>
  );
}

/** The way into the Market from Discover (v3 has no Market tab): buy, swap or find a maker. */
function MarketDoor() {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Shop the Market. Materials, tools and costume pieces to buy or swap"
      onPress={() => router.push('/market')}
      {...handlers}
      style={[
        styles.door,
        { backgroundColor: state === 'pressed' ? c.subtle : c.surface, borderColor: state === 'hover' ? c.inkMuted : c.border },
      ]}>
      <View style={styles.flex}>
        <Txt variant="bodyStrong">Shop the Market</Txt>
        <Txt variant="caption" color="inkMuted">
          Materials, tools and costume pieces to buy or swap
        </Txt>
      </View>
      <ChevronRight color={c.inkMuted} size={16} />
    </Pressable>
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
  flex: { flex: 1 },
  door: { flexDirection: 'row', alignItems: 'center', gap: space[12], borderWidth: borderWidth.default, borderRadius: radius.large, padding: space[16] },
  medium: { fontFamily: font.textMedium },
  panel: { borderWidth: borderWidth.default, borderRadius: 12, padding: space[16], gap: space[8] },
  tutorial: { borderWidth: borderWidth.default, borderRadius: radius.large, padding: space[16], gap: space[8] },
  tags: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
});
