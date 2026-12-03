import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, ChoiceCard, FieldLabel, Panel, Thumb } from '@/components/app/blocks';
import { TagsField } from '@/components/app/tags-field';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** P7 · Share a tutorial: a video first, then steps, level, what you'll need and time. */
export default function ShareTutorialScreen() {
  const [video, setVideo] = useState<string | null>(null);
  const [link, setLink] = useState('');
  const [title, setTitle] = useState('Spiky anime wig, from a flat lace-front');
  const [steps, setSteps] = useState(['Pin the wig to the head and section it into spikes.', 'Gel each section from root to tip, then twist.']);
  const [newStep, setNewStep] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [need, setNeed] = useState(['Lace-front wig', 'Strong-hold gel', 'Hair dryer']);
  const [time, setTime] = useState('2 hours');

  return (
    <AppScreen title="Share a tutorial" tab="post">
      <Thumb label={video ?? 'Wig'} height={180} />
      <FieldLabel>Video · recommended</FieldLabel>
      <Txt variant="caption" color="inkMuted">
        Most people learn faster watching. Add one any of these ways.
      </Txt>
      <ChoiceCard title="Upload a video" body="From your phone's photos" onPress={() => setVideo('Video from your photos')} />
      <ChoiceCard title="Record a video" body="Uses your camera and microphone" onPress={() => setVideo('Recorded video')} />
      <Input
        label="Link a video"
        placeholder="Paste a YouTube or Vimeo link"
        value={link}
        onChangeText={(t) => {
          setLink(t);
          if (t.trim()) setVideo('Linked video');
        }}
        inputProps={{ autoCapitalize: 'none', keyboardType: 'url' }}
      />

      <Input label="Title" value={title} onChangeText={setTitle} />

      <FieldLabel>Steps</FieldLabel>
      {steps.map((s, i) => (
        <Panel key={`${i}${s}`} style={styles.step}>
          <Thumb label="Tutorial step" size={64} />
          <Txt style={styles.flex}>{`Step ${i + 1} · ${s}`}</Txt>
        </Panel>
      ))}
      <View style={styles.addRow}>
        <View style={styles.flex}>
          <Input label="+ Add a step" placeholder="What happens next?" value={newStep} onChangeText={setNewStep} />
        </View>
        <Button
          label="Add"
          variant="secondary"
          disabled={!newStep.trim()}
          onPress={() => {
            setSteps([...steps, newStep.trim()]);
            setNewStep('');
          }}
        />
      </View>

      <FieldLabel>Level</FieldLabel>
      <ChipChoice options={['Beginner', 'Intermediate', 'Advanced']} value={level} onChange={setLevel} />
      <TagsField label="What you'll need" value={need} onChange={setNeed} />
      <Input label="About how long" value={time} onChangeText={setTime} />

      <Button
        label="Publish tutorial"
        block
        disabled={!title.trim() || steps.length === 0}
        onPress={() => router.replace({ pathname: '/create/posted', params: { kind: 'tutorial' } })}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  addRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space[12] },
});
