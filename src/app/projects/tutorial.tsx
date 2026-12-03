import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, ChoiceCard, FieldLabel, Panel, TextLink, Thumb } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Button, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const NEED = ['Lace-front wig', 'Strong-hold gel', 'Hair dryer', 'Wig head', 'Rat-tail comb'];
const STEPS = [
  { at: 'Step 1 · 0:45', text: 'Pin the wig to the head and section it into spikes.' },
  { at: 'Step 2 · 3:10', text: 'Gel each section from root to tip, then twist.' },
  { at: 'Step 3 · 6:30', text: 'Dry each spike upward on a low setting.' },
  { at: 'Step 4 · 9:15', text: 'Seal with spray and trim the tips.' },
];
const PROJECTS = [
  { title: 'Vigilante', body: 'Halloween · 1 of 5 pieces done' },
  { title: 'Fairy', body: 'Mia · made by Rosa Diaz' },
  { title: 'Space cowboy', body: 'Leo · chest plate by Sam Ortega' },
];

/** TU1 · Tutorial, and TU1p · Add to a project. */
export default function TutorialScreen() {
  const [saved, setSaved] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addedTo, setAddedTo] = useState<string | null>(null);
  return (
    <AppScreen title="Tutorial" tab="projects">
      <Thumb label="Wig · video, 12:40" height={220} />
      <Tag kind="forSale" label="Tutorial" />
      <Txt variant="caption" color="inkMuted">
        Video · 12 min · 6 steps · beginner
      </Txt>
      <Txt variant="heading" accessibilityRole="header">
        Spiky anime wig, from a flat lace-front
      </Txt>
      <Byline person="dani" detail="Wigs and sewing · San Francisco" onPress={() => router.push({ pathname: '/profile/maker/[id]', params: { id: 'dani' } })} />

      <FieldLabel>{"What you'll need"}</FieldLabel>
      <View style={styles.tags}>
        {NEED.map((n) => (
          <Tag key={n} kind="forSale" label={n} />
        ))}
      </View>

      <FieldLabel>Steps</FieldLabel>
      {STEPS.map((s) => (
        <Panel key={s.at} style={styles.step}>
          <Thumb label="Tutorial step" size={72} />
          <View style={styles.flex}>
            <Txt variant="caption" color="inkMuted">
              {s.at}
            </Txt>
            <Txt>{s.text}</Txt>
          </View>
        </Panel>
      ))}
      <Txt color="inkMuted">+ 2 more steps</Txt>

      {saved ? (
        <Panel tone="note" style={styles.step}>
          <Txt variant="bodyStrong" style={styles.flex}>
            ✓ Saved to your Saved list
          </Txt>
          <TextLink label="View" underline={false} href="/profile/saved" />
        </Panel>
      ) : (
        <Button label="Save tutorial" block onPress={() => setSaved(true)} />
      )}
      {addedTo ? (
        <Txt variant="caption" color="inkMuted">{`Added to ${addedTo}.`}</Txt>
      ) : null}
      <Button label="+ Add to a project" variant="secondary" block onPress={() => setAdding(true)} />
      <TextLink center label="Ask Dani a question" tone="ink" onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'dani' } })} />
      <TextLink
        center
        label="Rather not make it? Commission Dani instead →"
        underline={false}
        onPress={() => router.push({ pathname: '/market/maker/[id]', params: { id: 'dani' } })}
      />

      <Sheet visible={adding} onClose={() => setAdding(false)} title="Add to a project" note="It'll show on the project, so it's there when you're making it.">
        {PROJECTS.map((p) => (
          <ChoiceCard
            key={p.title}
            title={p.title}
            body={p.body}
            trailing={<Txt variant="headingSmall">+</Txt>}
            onPress={() => {
              setAddedTo(p.title);
              setAdding(false);
            }}
          />
        ))}
        <TextLink
          label="+ Start a new project"
          underline={false}
          onPress={() => {
            setAdding(false);
            router.push('/create/start-project');
          }}
        />
      </Sheet>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8], marginTop: space[4] },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
});
