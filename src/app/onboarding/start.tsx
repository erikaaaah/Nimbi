import { router, type Href } from 'expo-router';

import { ChoiceCard } from '@/components/app/blocks';
import { Wordmark } from '@/components/ds/brand';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';

const FIRST: { title: string; body: string; href: Href }[] = [
  { title: 'Explore costumes and makers', body: 'See what people are making, and who makes it.', href: '/discover' },
  { title: 'Start a project', body: "A costume you're working on, and what you need for it.", href: '/create/start-project' },
  { title: 'Add a fit model', body: "Save someone's measurements once: you, your kid, even your dog.", href: '/fit-models/add' },
  { title: 'List materials', body: "Sell, swap or give away what you don't need.", href: '/create/list-item' },
  { title: 'Share a tutorial or tip', body: "Show how you make something you're good at.", href: '/create/tutorial' },
  { title: 'Add to your collection', body: "Post something you've made.", href: '/create/share-work' },
];

/** O7 · Let's get started: the end of onboarding, and a first thing to do. */
export default function StartScreen() {
  return (
    <DsScreen>
      <Wordmark />
      <Txt variant="display" accessibilityRole="header">
        {"Let's get started."}
      </Txt>
      <Txt color="inkMuted">What do you want to do first?</Txt>
      {FIRST.map((f) => (
        <ChoiceCard
          key={f.title}
          title={f.title}
          body={f.body}
          onPress={() => {
            // Onboarding is done: Discover becomes home, and the chosen screen opens on top.
            router.replace('/discover');
            if (f.href !== '/discover') router.push(f.href);
          }}
        />
      ))}
    </DsScreen>
  );
}
