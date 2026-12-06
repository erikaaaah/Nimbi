import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, ChipChoice, FieldLabel, Panel, Thumb } from '@/components/app/blocks';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { Button, Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { photos } from '@/data/hallola';

const SESSIONS = [
  { title: 'Quick consult', body: 'About 20 minutes. A few questions answered and one rough sketch.', price: 25 },
  { title: 'Full design session', body: 'About an hour. Two sketch options, a materials list and a plan for who makes what.', price: 45 },
];

const TILE = 96;

/** DT1 · Design it together: book a session with a maker to turn a rough idea into a plan. */
export default function DesignTogetherScreen() {
  const [session, setSession] = useState(SESSIONS[0].title);
  const [meet, setMeet] = useState('Video call');
  const [idea, setIdea] = useState('Mia wants to be a fairy with sparkly wings. It has to be warm for trick-or-treating.');
  const [added, setAdded] = useState<string[]>([]);
  const [time, setTime] = useState<string | null>('Thu 6:00 pm');
  const [budget, setBudget] = useState('$150–$250');
  const price = SESSIONS.find((s) => s.title === session)?.price ?? 25;
  const picker = usePhotoPicker({ title: 'Add pictures', multiple: true, onPicked: (more) => setAdded((a) => [...a, ...more]) });

  return (
    <AppScreen title="Design it together" tab="projects">
      <Byline person="rosa" prefix="With" detail="Costumes · Berkeley · 4.9 ★ · 12 design sessions" />
      <Txt color="inkMuted">
        Bring a rough idea. Rosa helps turn it into a plan you can make yourself with her help, commission her to make it
        for you, or collaborate and make it together.
      </Txt>

      <View style={styles.sessions} accessibilityRole="radiogroup">
        {SESSIONS.map((s) => (
          <SessionCard key={s.title} {...s} selected={session === s.title} onPress={() => setSession(s.title)} />
        ))}
      </View>
      <Panel tone="note">
        <Txt variant="caption">Credited to your commission if you go ahead with Rosa.</Txt>
      </Panel>

      <FieldLabel>How would you like to meet?</FieldLabel>
      <ChipChoice options={['Video call', 'Messages', 'In person · nearby']} value={meet} onChange={setMeet} />
      <Txt variant="caption" color="inkMuted">
        Same price however you meet.
      </Txt>

      <Input label="Your rough idea" value={idea} onChangeText={setIdea} multiline />

      {/* Figma DT1: Mia's drawing still to come, Rosa's wings as a reference, then + Add. */}
      <FieldLabel>Anything that helps</FieldLabel>
      <View style={styles.thumbs}>
        <Thumb label="Needed: Mia's drawing" size={TILE} dashed />
        <Image source={photos.fairyWings} style={styles.thumb} resizeMode="cover" accessibilityLabel="Reference: painted fairy wings" />
        {added.map((uri, i) => (
          <Image key={uri} source={{ uri }} style={styles.thumb} resizeMode="cover" accessibilityLabel={`Your picture ${i + 1}`} />
        ))}
        <AddTile onPress={picker.open} />
      </View>
      {picker.ui}

      <FieldLabel>Pick a time</FieldLabel>
      <ChipChoice options={['Thu 6:00 pm', 'Fri 4:30 pm', 'Sat 10:00 am']} value={time} onChange={setTime} />
      <FieldLabel>Rough budget</FieldLabel>
      <ChipChoice options={['Under $150', '$150–$250', '$250+']} value={budget} onChange={setBudget} />

      <Button label={`Book and pay $${price}`} block disabled={!time} onPress={() => router.push('/projects/design-session')} />
    </AppScreen>
  );
}

/** A session to book: name and what you get on the left, the price on the right. Picked = strong outline. */
function SessionCard({ title, body, price, selected, onPress }: { title: string; body: string; price: number; selected: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityLabel={`${title}, $${price}. ${body}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.session,
        {
          backgroundColor: pressed ? c.subtle : c.background,
          borderColor: selected ? c.ink : c.border,
          borderWidth: selected ? borderWidth.strong : borderWidth.default,
        },
      ]}>
      <View style={styles.flex}>
        <Txt variant="bodyStrong">{title}</Txt>
        <Txt variant="caption" color="inkMuted">
          {body}
        </Txt>
      </View>
      <Txt variant="bodyStrong">{`$${price}`}</Txt>
    </Pressable>
  );
}

function AddTile({ onPress }: { onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add pictures"
      onPress={onPress}
      style={[styles.thumb, styles.add, { backgroundColor: c.subtle, borderColor: c.border }]}>
      <Txt variant="bodyStrong" color="inkMuted">
        + Add
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space[4] },
  sessions: { gap: space[16] },
  session: { flexDirection: 'row', alignItems: 'center', gap: space[16], padding: space[16], borderRadius: radius.large },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  thumb: { width: TILE, height: TILE, borderRadius: radius.medium },
  add: { alignItems: 'center', justifyContent: 'center', borderWidth: borderWidth.default },
});
