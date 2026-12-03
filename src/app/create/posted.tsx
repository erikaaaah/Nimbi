import { router, useLocalSearchParams } from 'expo-router';

import { AppScreen } from '@/components/app/app-screen';
import { Done, ListingRow, TextLink } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';

const KINDS = {
  work: {
    title: 'Your post is live',
    body: "It's on your profile and in your followers' feeds.",
    item: { label: 'Armor', title: 'Vigilante Chest Armor', meta: 'Sam Ortega · just now · Work' },
    view: 'View on your profile',
    href: '/profile' as const,
  },
  listing: {
    title: 'Your listing is live',
    body: 'People nearby and anyone shipping can find it in the Market.',
    item: { label: 'Materials', title: 'EVA foam offcuts, 10mm', meta: 'Swap · pickup or ship · just now' },
    view: 'View it in the Market',
    href: '/market' as const,
  },
  tutorial: {
    title: 'Your tutorial is live',
    body: 'People who want to learn this will see it in Discover.',
    item: { label: 'Wig', title: 'Spiky anime wig, from a flat lace-front', meta: 'Video · 12 min · beginner · just now' },
    view: 'View your tutorial',
    href: '/projects/tutorial' as const,
  },
};

/** PC1 · Posted, PC2 · Listed, PC3 · Tutorial published. */
export default function PostedScreen() {
  const { kind = 'work' } = useLocalSearchParams<{ kind?: keyof typeof KINDS }>();
  const k = KINDS[kind] ?? KINDS.work;
  return (
    <AppScreen title="Posted" tab="post" back={false}>
      <Done title={k.title} body={k.body} />
      <ListingRow imageLabel={k.item.label} title={k.item.title} meta={k.item.meta} href={k.href} />
      <Button label={k.view} block onPress={() => router.navigate(k.href)} />
      <Button label="Go to Discover" variant="secondary" block onPress={() => router.navigate('/discover')} />
      {kind !== 'work' ? <TextLink center label="Back to your profile" tone="ink" onPress={() => router.navigate('/profile')} /> : null}
      <TextLink center label="Share something else" tone="ink" onPress={() => router.navigate('/create')} />
    </AppScreen>
  );
}
