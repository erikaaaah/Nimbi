import { router } from 'expo-router';
import { useState } from 'react';

import { toggle } from '@/components/app/blocks';
import { OnboardingStep, STYLES, TileGrid } from '@/components/app/onboarding';
import { Input } from '@/components/ds/controls';
import { SolidBlock } from '@/components/ds/brand';
import { saveProfile } from '@/lib/my-profile';

/** O3 · What are you into? Pick styles from the tiles first; typing is the fallback. Step 1 of 7. */
export default function InterestsScreen() {
  const [picked, setPicked] = useState<string[]>([]);
  const [other, setOther] = useState('');
  // Saved to your account so Discover's For you can lead with what you picked.
  const next = () => {
    const styles = [...picked, ...other.split(',').map((t) => t.trim()).filter(Boolean)];
    if (styles.length) void saveProfile({ styles });
    router.push('/onboarding/goals');
  };

  return (
    <OnboardingStep
      step="1 of 7"
      title="What are you into?"
      help="Pick as many as you like. You can change these anytime in Edit profile."
      next={next}>
      <TileGrid tilted tiles={STYLES} isSelected={(t) => picked.includes(t)} onPress={(t) => setPicked(toggle(picked, t))} />
      {/* The label would sit on the grid: give it solid paper (see SolidBlock). */}
      <SolidBlock>
      <Input
        label="Something else?"
        placeholder="Type your own, like cottagecore"
        value={other}
        onChangeText={setOther}
        inputProps={{ autoCapitalize: 'none', returnKeyType: 'done' }}
      />
      </SolidBlock>
    </OnboardingStep>
  );
}
