import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, ListingRow, Segmented, TextLink, Thumb } from '@/components/app/blocks';
import { PostCard } from '@/components/app/feed';
import { ListingItem } from '@/components/app/market';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { findListings, people } from '@/data/hallola';
import { useMyTutorials } from '@/lib/my-tutorials';
import { searchListings, searchPosts } from '@/lib/search';

/** The tutorial that ships with the app (TU1). */
const SAMPLE = { title: 'Sew a simple lined cape' };

const split = (v?: string) => (v ? v.split('|').filter(Boolean) : []);

/** D4 · Results, as a list or on a map. With `shop`, it's the Market's listings (Search on Buy or swap). */
export default function ResultsScreen() {
  const p = useLocalSearchParams<{ q?: string; shop?: string; cats?: string; types?: string; cond?: string; tutorials?: string }>();
  const mine = useMyTutorials();
  const q = (p.q ?? '').trim();
  const [view, setView] = useState<'list' | 'map'>('list');
  if (p.tutorials) {
    // Tutorials: the sample in the app (Dani's wig) plus any you've published.
    const all = [
      { id: 'lined-cape', title: SAMPLE.title, meta: `${people.dani.name} · video · 6 steps · beginner`, href: '/projects/tutorial' as const },
      ...mine.map((t) => ({ id: t.id, title: t.title, meta: `You · ${t.video ? 'video · ' : ''}${t.steps.length} steps`, href: { pathname: '/tutorials/[id]' as const, params: { id: t.id } } })),
    ];
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const found = all.filter((t) => words.every((w) => t.title.toLowerCase().includes(w)));
    return (
      <AppScreen title={`${q ? `"${q}"` : 'Tutorials'} · ${found.length}`} tab="discover">
        {found.length ? (
          found.map((t) => <ListingRow key={t.id} imageLabel="Tutorial" tag="Tutorial" title={t.title} meta={t.meta} href={t.href} />)
        ) : (
          <Txt color="inkMuted">No tutorials match yet. Try a shorter search, or share one of your own.</Txt>
        )}
        <TextLink center label="Share a tutorial ›" underline={false} onPress={() => router.push('/create/tutorial')} />
      </AppScreen>
    );
  }
  if (p.shop) {
    const found = findListings({ q, categories: split(p.cats), types: split(p.types), conditions: split(p.cond) });
    const what = q || [...split(p.types), ...split(p.cats)][0] || 'Buy or swap';
    return (
      <AppScreen title={`"${what}" · ${found.length}`} tab="discover">
        {found.length ? (
          found.map((l) => <ListingItem key={l.id} listing={{ ...l, feature: false }} />)
        ) : (
          <Txt color="inkMuted">Nothing in the Market matches yet. Try fewer filters, or browse everything.</Txt>
        )}
        <TextLink center label="Browse the whole Market ›" underline={false} onPress={() => router.push('/market')} />
      </AppScreen>
    );
  }
  // Everything: posts in the feed that fit, best first, then what's in the Market.
  const found = searchPosts(q);
  const forSale = searchListings(q);
  const count = found.length + forSale.length;
  return (
    <AppScreen title={q ? `"${q}" · ${count}` : 'Everything'} tab="discover">
      <Segmented
        options={[
          { value: 'list', label: 'List' },
          { value: 'map', label: 'Map' },
        ]}
        value={view}
        onChange={setView}
      />
      {view === 'list' ? (
        count ? (
          <>
            {found.length ? (
              <View style={styles.section}>
                <FieldLabel>{`Posts · ${found.length}`}</FieldLabel>
                {found.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </View>
            ) : null}
            {forSale.length ? (
              <View style={styles.section}>
                <FieldLabel>{`In the Market · ${forSale.length}`}</FieldLabel>
                {forSale.map((l) => (
                  <ListingItem key={l.id} listing={{ ...l, feature: false }} />
                ))}
              </View>
            ) : null}
          </>
        ) : (
          <>
            <Txt color="inkMuted">{`Nothing matches "${q}" yet. Try one word, like "ears" or "wings".`}</Txt>
            <TextLink center label="Back to Discover ›" underline={false} onPress={() => router.navigate('/discover')} />
          </>
        )
      ) : (
        <View style={styles.map}>
          <Thumb label="Map · results within 10 miles" height={420} />
          <Txt variant="caption" color="inkMuted">
            Only neighborhoods show, never addresses.
          </Txt>
        </View>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  map: { gap: space[8] },
  section: { gap: space[16] },
});
