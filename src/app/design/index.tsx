import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';

import { TopBar } from '@/components/top-bar';
import { Body, Button, Chip, ChipRow, Eyebrow, Placeholder, Screen, Small, Title } from '@/components/ui';
import { Colors, Radius, Spacing, Type } from '@/constants/theme';
import { ideaPrompts } from '@/data/mock';

/** 07 · Design your costume. Start anywhere: type an idea, or point at a prompt. */
export default function DesignScreen() {
  const [idea, setIdea] = useState('');
  const [prompt, setPrompt] = useState<string | null>(null);
  const ready = idea.trim().length > 0 || prompt !== null;

  const startAgain = (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        setIdea('');
        setPrompt(null);
      }}>
      <Small>Start again</Small>
    </Pressable>
  );

  return (
    <Screen header={<TopBar title="Designing your costume" right={startAgain} />}>
      <Placeholder caption="Your avatar wearing the costume is generated here" height={300} />
      <Title>What would you like to make?</Title>
      <Body>Start anywhere. Describe a character, an object, a feeling, or just one detail you want to include.</Body>

      <Eyebrow>Your idea</Eyebrow>
      <TextInput
        accessibilityLabel="Your idea"
        placeholder="Describe what you would like to make"
        placeholderTextColor={Colors.textMuted}
        value={idea}
        onChangeText={setIdea}
        multiline
        style={styles.input}
      />

      <Eyebrow>Or start with a prompt</Eyebrow>
      <ChipRow>
        {ideaPrompts.map((p) => (
          <Chip key={p} label={p} selected={prompt === p} onPress={() => setPrompt(prompt === p ? null : p)} />
        ))}
      </ChipRow>

      <Button
        label="Sketch this"
        disabled={!ready}
        onPress={() => router.push({ pathname: '/design/try-on', params: { idea: idea.trim() || prompt || '' } })}
      />
      <Small>
        Offered as soon as there’s enough to draw. Changing your mind costs nothing: it re-renders in place and
        keeps the pose.
      </Small>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    ...Type.body,
    color: Colors.text,
    minHeight: 96,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.small,
    padding: Spacing.three,
    textAlignVertical: 'top',
  },
});
