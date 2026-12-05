import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { CheckRow, DashedButton, FieldLabel, Panel, toggle } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

const MINE = [
  { title: 'Acrylic paint set, 12 colors', detail: 'Half used · from your materials' },
  { title: 'Contact cement, 3 oz', detail: 'Unopened' },
];

/** S1 · Propose a swap: pick what you'll give from your collection, and a note about meeting. */
export default function ProposeSwapScreen() {
  const [offer, setOffer] = useState<string[]>([MINE[0].title]);
  const [note, setNote] = useState('Happy to meet at the Fruitvale BART on Saturday.');
  return (
    <AppScreen title="Propose a swap" tab="discover">
      <Txt variant="heading" accessibilityRole="header">
        Swap with Dev
      </Txt>
      <Txt color="inkMuted">
        For EVA foam offcuts, 10mm. Dev would like acrylic paint, contact cement or Worbla scraps.
      </Txt>

      <FieldLabel>Offer from your collection</FieldLabel>
      <Panel>
        {MINE.map((m) => (
          <CheckRow
            key={m.title}
            label={`${m.title}\n${m.detail}`}
            checked={offer.includes(m.title)}
            onPress={() => setOffer(toggle(offer, m.title))}
          />
        ))}
      </Panel>
      <DashedButton label="+ Add something else" onPress={() => router.push('/create/list-item')} />
      <Txt variant="caption" color="inkMuted">
        Not listed yet
      </Txt>

      <Input label="Note to Dev" value={note} onChangeText={setNote} multiline />
      <Button label="Send swap offer" block disabled={offer.length === 0} onPress={() => router.replace('/market/swap/offer')} />
      <Txt variant="caption" color="inkMuted">
        {"No money changes hands. You both mark it done when you've met."}
      </Txt>
    </AppScreen>
  );
}
