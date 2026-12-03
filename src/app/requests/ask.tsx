import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel } from '@/components/app/blocks';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

const COMMON = ['Is glue OK instead of sewing?', 'Can I fit from a try-on photo?', 'Any material allergies?', 'Can the date move?'];

/** K3 · Ask a question before you quote. Answers stay on the project. */
export default function AskQuestionScreen() {
  const [q, setQ] = useState(
    "Does Mia need to see well out of the umbrella hat for trick-or-treating? I'd have it sit a little bit higher on her head.",
  );
  return (
    <AppScreen title="Ask Marisol" tab="projects">
      <Tag kind="commission" label="Rosa's view" />
      <Txt variant="heading" accessibilityRole="header">
        Ask before you quote
      </Txt>
      <Txt color="inkMuted">Questions and answers stay on the project, so nothing gets lost in messages.</Txt>
      <FieldLabel>Common questions</FieldLabel>
      <ChipChoice options={COMMON} value={null} onChange={setQ} />
      <Input label="Your question" value={q} onChangeText={setQ} multiline />
      <Button label="Send question" block disabled={!q.trim()} onPress={() => router.replace('/requests')} />
    </AppScreen>
  );
}
