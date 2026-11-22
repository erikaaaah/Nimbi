import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Pill, TopBar } from '@/components/top-bar';
import { Button, Chip, ChipRow, Eyebrow, Placeholder, Screen, Small } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { changeOptions, FREE_SKETCHES } from '@/data/mock';

/** 08 · Try-on. Three free sketches; each change re-renders in place and keeps the pose. */
export default function TryOnScreen() {
  const { idea } = useLocalSearchParams<{ idea?: string }>();
  const [sketch, setSketch] = useState(1);
  const [change, setChange] = useState<string | null>(null);
  const outOfSketches = sketch >= FREE_SKETCHES;

  return (
    <Screen
      header={<TopBar title="Try-on" right={<Small>{`Sketch ${sketch} of ${FREE_SKETCHES} free`}</Small>} />}>
      <View style={{ alignItems: 'flex-end' }}>
        <Pill label="read this page" inverted />
      </View>
      <Placeholder
        caption={`Your avatar wearing the costume is generated here${idea ? ` · “${idea}”` : ''}${
          change ? ` · changing: ${change.toLowerCase()}` : ''
        }`}
        height={380}
      />

      <Eyebrow>Change something</Eyebrow>
      <ChipRow>
        {changeOptions.map((c) => (
          <Chip key={c} label={c} selected={change === c} onPress={() => setChange(change === c ? null : c)} />
        ))}
      </ChipRow>
      <Small>Each change re-renders in place and keeps the pose, so comparing is easy.</Small>

      <View style={{ gap: Spacing.two }}>
        <Button label="Start making" onPress={() => router.push('/design/plan')} />
        <View style={{ flexDirection: 'row', gap: Spacing.two }}>
          <Button
            label="Make a change"
            variant="secondary"
            disabled={!change || outOfSketches}
            onPress={() => {
              setSketch(sketch + 1);
              setChange(null);
            }}
            style={{ flex: 1 }}
          />
          <Button label="Start over" variant="secondary" onPress={() => router.back()} style={{ flex: 1 }} />
        </View>
        {outOfSketches ? <Small>That was the last free sketch. You can still start making this one.</Small> : null}
      </View>
    </Screen>
  );
}
