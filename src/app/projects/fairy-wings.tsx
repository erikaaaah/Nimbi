import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { Bubble, Byline, FieldLabel, Panel, Receipt, Steps } from '@/components/app/blocks';
import { Button, Input, Tag } from '@/components/ds/controls';

/** J2 · Project page (Marisol's view): progress, Rosa's question, your answer, and the brief. */
export default function FairyWingsScreen() {
  const [answer, setAnswer] = useState("Yes please, she'll be on stairs and crossing streets. Mesh is perfect.");
  const [sent, setSent] = useState(false);
  return (
    <AppScreen title="Fairy wings" tab="projects">
      <Tag kind="commission" label="Marisol's view" />
      <Byline person="rosa" prefix="With" detail="Costumes · Berkeley · 4.9 ★" />

      <Panel>
        <FieldLabel>Progress</FieldLabel>
        <Steps
          steps={[
            { label: 'Request sent', date: 'Oct 22', state: 'done' },
            { label: 'Rosa asked a question', date: 'Today', state: sent ? 'done' : 'current' },
            { label: 'Quote', state: sent ? 'current' : 'todo' },
            { label: 'Making it', state: 'todo' },
            { label: 'Delivered', state: 'todo' },
          ]}
        />
      </Panel>

      <Panel>
        <FieldLabel>Questions and answers</FieldLabel>
        <Bubble
          from="Rosa"
          text="Does Mia need to see well out of the hood for trick-or-treating? I'd add a mesh panel at eye level so she can."
        />
        {sent ? <Bubble mine from="You" text={answer} /> : null}
      </Panel>

      {sent ? (
        <Button label="See Rosa's quote" block onPress={() => router.push('/projects/quote')} />
      ) : (
        <>
          <Input label="Your answer" value={answer} onChangeText={setAnswer} multiline />
          <Button label="Send answer" block disabled={!answer.trim()} onPress={() => setSent(true)} />
        </>
      )}

      <FieldLabel>Your brief</FieldLabel>
      <Receipt
        rows={[
          { label: 'For', value: 'Mia · 6 measurements' },
          { label: 'Age', value: '8' },
          { label: 'Needed by', value: 'Fri, Oct 31' },
          { label: 'Budget', value: '$150–$250' },
        ]}
      />
    </AppScreen>
  );
}
