import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ChoiceCard } from '@/components/app/blocks';
import { OnboardingStep } from '@/components/app/onboarding';
import { space } from '@/constants/tokens';

const FIRST: { title: string; body: string; href: Href }[] = [
  { title: 'Explore costumes and makers', body: 'See what people are making, and who makes it.', href: '/discover' },
  { title: 'Start a project', body: "A costume you're working on, and what you need for it.", href: '/create/start-project' },
  { title: 'Add a fit model', body: "Save someone's measurements once: you, your kid, even your dog.", href: '/fit-models/add' },
  { title: 'List materials', body: "Sell, swap or give away what you don't need.", href: '/create/list-item' },
  { title: 'Share a tutorial or tip', body: "Show how you make something you're good at.", href: '/create/tutorial' },
  { title: 'Add to your collection', body: "Post something you've made.", href: '/create/share-work' },
];

/**
 * O7 · Let's get started: the end of onboarding, and a first thing to do. A Linen band with
 * the big title, then the choices on graph paper. Each choice is the way on.
 */
export default function StartScreen() {
  return (
    <OnboardingStep display title="Let's get started." help="What do you want to do first?">
      <View style={styles.list}>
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
      </View>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[16] },
});
