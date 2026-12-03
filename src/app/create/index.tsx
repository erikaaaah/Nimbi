import { router, Stack } from 'expo-router';

import { AppScreen, BarLink } from '@/components/app/app-screen';
import { ChoiceCard } from '@/components/app/blocks';
import { Txt } from '@/components/ds/theme';

const CHOICES = [
  { title: 'Share work', body: 'Something you made, with materials and techniques', href: '/create/share-work' as const },
  { title: 'Start a project', body: "A costume you're working on, and what you need for it", href: '/create/start-project' as const },
  { title: 'List an item', body: 'Sell or swap from your collection', href: '/create/list-item' as const },
  { title: 'Offer commissions', body: 'Open your slots, set prices and turnaround', href: '/create/commission-settings' as const },
  { title: 'Share a tutorial', body: 'Step by step, with photos', href: '/create/tutorial' as const },
];

/** P1 · What are you sharing? The + Post tab. */
export default function CreateScreen() {
  return (
    <AppScreen title="Post" tab="post" home right={<BarLink label="Inbox · 2" href="/inbox" strong />}>
      <Stack.Screen options={{ animation: 'none' }} />
      <Txt variant="heading" accessibilityRole="header">
        What are you sharing?
      </Txt>
      {CHOICES.map((c) => (
        <ChoiceCard key={c.title} title={c.title} body={c.body} onPress={() => router.push(c.href)} />
      ))}
      <ChoiceCard
        title="Host an event"
        body="Meetups, swaps, workshops"
        disabled
        trailing={
          <Txt variant="caption" color="inkMuted">
            Soon
          </Txt>
        }
      />
    </AppScreen>
  );
}
