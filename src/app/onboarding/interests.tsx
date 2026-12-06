import { router } from 'expo-router';
import { useState } from 'react';

import { toggle } from '@/components/app/blocks';
import { OnboardingStep, TileGrid, type Tile } from '@/components/app/onboarding';
import { Input } from '@/components/ds/controls';
import { SolidBlock } from '@/components/ds/brand';

const STYLES: Tile[] = [
  { title: 'Fantasy', body: 'Elves, fairies and enchanted armor' },
  { title: 'Sci-fi', body: 'Robots, space suits and cyberpunk' },
  { title: 'Spooky', body: 'Witches, ghosts and skeletons' },
  { title: 'Whimsical', body: 'Storybook and fairytale looks' },
  { title: 'Historical', body: 'Period gowns and uniforms' },
  { title: 'Anime', body: 'Anime, manga and game cosplay' },
  { title: 'Creatures', body: 'Masks, monsters and fursuits' },
  { title: 'Cute and cozy', body: 'Soft, playful looks for all ages' },
];

/** O3 · What are you into? Pick styles from the tiles first; typing is the fallback. Step 1 of 7. */
export default function InterestsScreen() {
  const [picked, setPicked] = useState<string[]>([]);
  const [other, setOther] = useState('');

  return (
    <OnboardingStep
      step="1 of 7"
      title="What are you into?"
      help="Pick as many as you like. You can change these anytime in Edit profile."
      next={() => router.push('/onboarding/goals')}>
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
