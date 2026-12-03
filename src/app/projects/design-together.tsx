import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, ChipChoice, FieldLabel, Panel, Thumb } from '@/components/app/blocks';
import { Button, Input, OptionCard } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const SESSIONS = [
  { title: 'Quick consult', body: 'About 20 minutes. A few questions answered and one rough sketch.', price: 25 },
  { title: 'Full design session', body: 'About an hour. Two sketch options, a materials list and a plan for who makes what.', price: 45 },
];

/** DT1 · Design it together: book a session with a maker to turn a rough idea into a plan. */
export default function DesignTogetherScreen() {
  const [session, setSession] = useState(SESSIONS[0].title);
  const [meet, setMeet] = useState('Video call');
  const [idea, setIdea] = useState('Mia wants to be a fairy with sparkly wings. It has to be warm for trick-or-treating.');
  const [time, setTime] = useState<string | null>('Thu 6:00 pm');
  const [budget, setBudget] = useState('$150–$250');
  const price = SESSIONS.find((s) => s.title === session)?.price ?? 25;

  return (
    <AppScreen title="Design it together" tab="projects">
      <Byline person="rosa" prefix="With" detail="Costumes · Berkeley · 4.9 ★ · 12 design sessions" />
      <Txt>
        Bring a rough idea. Rosa helps turn it into a plan you can make yourself with her help, commission her to make it
        for you, or collaborate and make it together.
      </Txt>

      {SESSIONS.map((s) => (
        <OptionCard
          key={s.title}
          title={`${s.title} · $${s.price}`}
          description={s.body}
          selected={session === s.title}
          onPress={() => setSession(s.title)}
        />
      ))}
      <Panel tone="note">
        <Txt variant="caption">Credited to your commission if you go ahead with Rosa.</Txt>
      </Panel>

      <FieldLabel>How would you like to meet?</FieldLabel>
      <ChipChoice options={['Video call', 'Messages', 'In person · nearby']} value={meet} onChange={setMeet} />
      <Txt variant="caption" color="inkMuted">
        Same price however you meet.
      </Txt>

      <Input label="Your rough idea" value={idea} onChangeText={setIdea} multiline />

      <FieldLabel>Anything that helps</FieldLabel>
      <View style={styles.row}>
        <Thumb label="Needed: Mia's drawing" size={96} dashed />
        <Thumb label="+ Add" size={96} />
      </View>

      <FieldLabel>Pick a time</FieldLabel>
      <ChipChoice options={['Thu 6:00 pm', 'Fri 4:30 pm', 'Sat 10:00 am']} value={time} onChange={setTime} />
      <Input label="Rough budget" value={budget} onChangeText={setBudget} />

      <Button label={`Book and pay $${price}`} block disabled={!time} onPress={() => router.push('/projects/design-session')} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[8] },
});
