import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BarLink, AppScreen } from '@/components/app/app-screen';
import {
  Banner,
  CheckRow,
  ChoiceCard,
  CtaCard,
  FilterChip,
  ListingRow,
  SectionHead,
  Segmented,
  TextLink,
  toggle,
} from '@/components/app/blocks';
import { PostCard } from '@/components/app/feed';
import { Sheet } from '@/components/app/sheet';
import { Button, Chip } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { CRAFTS, LEVELS, nearYou, posts, PRICES, THEMES } from '@/data/hallola';

type FilterKey = 'theme' | 'level' | 'craft' | 'price';
const FILTERS: { key: FilterKey; label: string; options: string[] }[] = [
  { key: 'theme', label: 'Theme', options: THEMES },
  { key: 'level', label: 'Skill level', options: LEVELS },
  { key: 'craft', label: 'Craft', options: CRAFTS },
  { key: 'price', label: 'Price', options: PRICES },
];

const WAYS = [
  { title: 'Make the whole thing', body: 'A full commission, quoted and made for you', href: { pathname: '/market', params: { show: 'Commission' } } as const },
  { title: 'Make it together', body: "Share the build with a maker. You'll choose who makes what next.", href: '/projects/design-together' as const },
  { title: 'Book a design session', body: 'Plan it with a maker, however you like to meet. From $25.', href: '/projects/design-together' as const },
  { title: 'Ask for advice', body: 'Message a maker with a question', href: '/create/ask-advice' as const },
];

/** D1 · Discover. The feed, with filters (D1fa–D1fd, D1x) and the "work with a maker" sheet (D1w). */
export default function DiscoverScreen() {
  const [audience, setAudience] = useState<'everyone' | 'following'>('everyone');
  const [nearMe, setNearMe] = useState(false);
  const [picked, setPicked] = useState<Record<FilterKey, string[]>>({ theme: [], level: [], craft: [], price: [] });
  const [open, setOpen] = useState<FilterKey | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const [ways, setWays] = useState(false);

  const filtered = useMemo(() => {
    return posts.filter(
      (p) =>
        (audience === 'everyone' || p.author === 'rosa') &&
        (picked.theme.length === 0 || picked.theme.some((t) => p.themes.includes(t))) &&
        (picked.craft.length === 0 || picked.craft.some((t) => p.crafts.includes(t))) &&
        (picked.level.length === 0 || picked.level.includes(p.level)),
    );
  }, [audience, picked]);

  const active = [...picked.theme, ...picked.level, ...picked.craft, ...picked.price];
  const filtering = active.length > 0 || nearMe;
  const sheet = FILTERS.find((f) => f.key === open);

  return (
    <AppScreen
      title="Discover"
      tab="discover"
      home
      right={
        <>
          <BarLink label="Search" href="/discover/search" />
          <BarLink label="Inbox · 2" href="/inbox" strong />
        </>
      }>
      <Stack.Screen options={{ animation: 'none' }} />

      <Banner
        person="rosa"
        title="Rosa sent your quote · $48"
        body="Fairy wings for Mia · you make the skirt"
        action="Review"
        onPress={() => router.push('/projects/quote')}
      />

      <Segmented
        options={[
          { value: 'everyone', label: 'Everyone' },
          { value: 'following', label: 'Following' },
        ]}
        value={audience}
        onChange={setAudience}
      />

      <View style={styles.filters}>
        <Chip label="Near me" selected={nearMe} onPress={() => setNearMe(!nearMe)} />
        {FILTERS.map((f) => (
          <FilterChip
            key={f.key}
            label={f.label}
            count={picked[f.key].length}
            onPress={() => {
              setDraft(picked[f.key]);
              setOpen(f.key);
            }}
          />
        ))}
      </View>

      {filtering ? (
        <View style={styles.summary}>
          <Txt variant="caption" color="inkMuted" style={styles.flex}>
            {`${filtered.length} posts${active.length ? ` · ${active.join(' · ')}` : ''}`}
          </Txt>
          <TextLink
            label="Clear filters"
            onPress={() => {
              setPicked({ theme: [], level: [], craft: [], price: [] });
              setNearMe(false);
            }}
          />
        </View>
      ) : null}

      <CtaCard
        title="Commission or collaborate"
        body="Have a maker make all of it or one piece, get their advice, or book a design session."
        onPress={() => setWays(true)}
      />

      {filtered.slice(0, 1).map((p) => (
        <PostCard key={p.id} post={p} />
      ))}

      {!filtering ? (
        <>
          <SectionHead title="New near you" />
          {nearYou.map((n) => (
            <ListingRow
              key={n.id}
              imageLabel={n.label}
              tag={n.tag}
              title={n.title}
              meta={n.meta}
              fact={n.fact}
              href={n.tag === 'Tutorial' ? '/projects/tutorial' : '/market/listing/foam-offcuts'}
            />
          ))}
        </>
      ) : null}

      {filtered.slice(1).map((p) => (
        <PostCard key={p.id} post={p} />
      ))}

      {filtered.length === 0 ? (
        <Txt color="inkMuted">Nothing matches all of those yet. Try clearing a filter.</Txt>
      ) : null}

      <Sheet
        visible={!!sheet}
        onClose={() => setOpen(null)}
        title={sheet?.label}
        footer={
          <>
            <TextLink label="Clear" underline={false} onPress={() => setDraft([])} />
            <View style={styles.flex} />
            <Button
              label="Done"
              onPress={() => {
                if (open) setPicked({ ...picked, [open]: draft });
                setOpen(null);
              }}
            />
          </>
        }>
        {sheet?.options.map((o) => (
          <CheckRow key={o} label={o} checked={draft.includes(o)} onPress={() => setDraft(toggle(draft, o))} />
        ))}
      </Sheet>

      <Sheet
        visible={ways}
        onClose={() => setWays(false)}
        title="How would you like to work with a maker?"
        note="Every option starts with a maker you choose. Nothing is charged until you agree.">
        {WAYS.map((w) => (
          <ChoiceCard
            key={w.title}
            title={w.title}
            body={w.body}
            onPress={() => {
              setWays(false);
              router.push(w.href);
            }}
          />
        ))}
      </Sheet>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  summary: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
});
