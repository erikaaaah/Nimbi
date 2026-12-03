import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { CheckRow, ChipChoice, FieldLabel, Panel, toggle } from '@/components/app/blocks';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** K7 · Decline (Rosa's view): a kind, short reason, and optionally someone better suited. */
export default function DeclineScreen() {
  const [reason, setReason] = useState('Not enough time');
  const [note, setNote] = useState("Not enough time to do it well before Oct 31. I'd love to for next year!");
  const [suggest, setSuggest] = useState<string[]>([]);
  return (
    <AppScreen title="Decline" tab="projects">
      <Tag kind="commission" label="Rosa's view" />
      <Txt variant="heading" accessibilityRole="header">
        Decline this request
      </Txt>
      <Txt color="inkMuted">Marisol will see your reason. Kind and short is best.</Txt>
      <FieldLabel>Reason</FieldLabel>
      <ChipChoice options={['Not enough time', 'Outside what I make', 'Budget too low', 'Fully booked']} value={reason} onChange={setReason} />
      <Input label="Note (optional)" value={note} onChangeText={setNote} multiline />
      <FieldLabel>Suggest another maker (optional)</FieldLabel>
      <Txt variant="caption" color="inkMuted">
        Recommend anyone who you think could be a good fit. Marisol sees who you suggested, nothing is shared until she
        reaches out.
      </Txt>
      <Panel>
        <Txt variant="label" color="inkMuted">
          Makers you follow
        </Txt>
        <CheckRow label="Ana Lopez · wings and creatures" checked={suggest.includes('ana')} onPress={() => setSuggest(toggle(suggest, 'ana'))} />
        <Txt variant="label" color="inkMuted">
          Also a good match
        </Txt>
        <CheckRow label="Dani Sato · wigs and sewing" checked={suggest.includes('dani')} onPress={() => setSuggest(toggle(suggest, 'dani'))} />
      </Panel>
      <Button label="Send" block onPress={() => router.replace('/requests')} />
    </AppScreen>
  );
}
