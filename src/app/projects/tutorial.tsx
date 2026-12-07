import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, ChoiceCard, FieldLabel, Panel, TextLink, Thumb } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Button, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const NEED = ['Fabric, 2 yd', 'Lining, 2 yd', 'Fabric scissors', 'Pins', 'Sewing machine', 'Ribbon for the ties'];
const STEPS = [
  { at: 'Step 1 · 0:40', text: 'Fold the fabric and cut two half-circle panels, with a neck curve.' },
  { at: 'Step 2 · 3:20', text: 'Cut the lining the same way, from the same pattern.' },
  { at: 'Step 3 · 6:05', text: 'Pin the shell to the lining, right sides together, and sew around the edge.' },
  { at: 'Step 4 · 9:30', text: 'Leave the neck open, turn it right side out and press the seams.' },
];
const PROJECTS = [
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
      <Thumb label="Sewing · video, 14:20" height={220} />
      <Tag kind="forSale" label="Tutorial" />
      <Txt variant="caption" color="inkMuted">
        Video · 14 min · 6 steps · beginner
      </Txt>
      <Txt variant="heading" accessibilityRole="header">
        Sew a simple lined cape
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
