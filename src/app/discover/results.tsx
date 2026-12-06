import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ListingRow, Segmented, TextLink, Thumb } from '@/components/app/blocks';
import { ListingItem } from '@/components/app/market';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { findListings, people } from '@/data/hallola';
import { useMyTutorials } from '@/lib/my-tutorials';

const RESULTS = [
  { id: 'foam-offcuts', tag: 'Swap', kind: 'forSale' as const, label: 'Materials', title: 'EVA foam offcuts, 10mm', meta: 'Dev Patel · 2 mi', fact: 'Pickup this week', href: '/market/listing/foam-offcuts' as const },
  { id: 'foam-clay', tag: 'For sale', kind: 'forSale' as const, label: 'Materials', title: 'Foam clay, 4 tubs', meta: 'Ana Lopez · 6 mi · unopened', fact: 'Ships in 1–2 days', price: '$22', href: '/market/listing/foam-clay' as const },
  { id: 'foam-armor', label: 'Armor', title: 'Foam armor commissions', meta: 'Sam Ortega', fact: 'Made in 2–3 weeks', price: '$120–$600', href: '/market/maker/sam' as const },
];

/** The tutorial that ships with the app (TU1). */
const SAMPLE = { title: 'Spiky anime wig, from a flat lace-front' };

const split = (v?: string) => (v ? v.split('|').filter(Boolean) : []);

/** D4 · Results, as a list or on a map. With `shop`, it's the Market's listings (Search on Buy or swap). */
export default function ResultsScreen() {
  const p = useLocalSearchParams<{ q?: string; shop?: string; cats?: string; types?: string; cond?: string; tutorials?: string }>();
  const mine = useMyTutorials();
  const q = p.q ?? (p.shop ? '' : 'foam');
  const [view, setView] = useState<'list' | 'map'>('list');
  if (p.tutorials) {
    // Tutorials: the sample in the app (Dani's wig) plus any you've published.
    const all = [
      { id: 'spiky-wig', title: SAMPLE.title, meta: `${people.dani.name} · video · 4 steps · beginner`, href: '/projects/tutorial' as const },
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
  return (
    <AppScreen title={`"${q}" · 18`} tab="discover">
      <Segmented
        options={[
          { value: 'list', label: 'List' },
          { value: 'map', label: 'Map' },
        ]}
        value={view}
        onChange={setView}
      />
      {view === 'list' ? (
        RESULTS.map((r) => (
          <ListingRow
            key={r.id}
            imageLabel={r.label}
            tag={r.tag}
            title={r.title}
            meta={r.meta}
            fact={r.fact}
            price={r.price}
            href={r.href}
          />
        ))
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
});
