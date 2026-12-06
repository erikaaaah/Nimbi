import { router, type Href } from 'expo-router';

import { ChoiceCard } from './blocks';
import { Sheet } from './sheet';

const WAYS: { title: string; body: string; href: Href }[] = [
  { title: 'Make the whole thing', body: 'A full commission, quoted and made for you', href: '/projects/choose-maker' as Href },
  { title: 'Make it together', body: "Share the build with a maker. You'll choose who makes what next.", href: '/projects/design-together' },
  { title: 'Book a design session', body: 'Plan it with a maker, however you like to meet. From $25.', href: '/projects/design-together' },
  { title: 'Ask for advice', body: 'A question for a maker who knows. Asking is free.', href: '/create/ask-advice' },
];

/** D1w · Work with a maker: the four ways to work with one, each a card that opens its flow. */
export function WorkWithMakerSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="How would you like to work with a maker?"
      note="Every option starts with a maker you choose. Nothing is charged until you agree.">
      {WAYS.map((w) => (
        <ChoiceCard
          key={w.title}
          title={w.title}
          body={w.body}
          onPress={() => {
            onClose();
            router.push(w.href);
          }}
        />
      ))}
    </Sheet>
  );
}
