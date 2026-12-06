import { router } from 'expo-router';
import { useState } from 'react';

import { OnboardingStep, OptionList } from '@/components/app/onboarding';
import { saveProfile } from '@/lib/my-profile';

const LEVELS = [
  { title: 'Beginner', body: 'New to making' },
  { title: 'Intermediate', body: "You've made a few things" },
  { title: 'Advanced', body: "You've made a lot" },
  { title: 'Professional', body: "It's your job" },
];

/** O5 · How much have you made? Pick one. */
export default function LevelScreen() {
  const [picked, setPicked] = useState<string[]>([]);
  const next = () => {
    if (picked[0]) void saveProfile({ level: picked[0] });
    router.push('/onboarding/skills');
  };
  return (
    <OnboardingStep
      step="3 of 7"
      title="How much have you made?"
      help="Pick the one that fits best. You can change it anytime."
      next={next}
      skip={next}>
      <OptionList options={LEVELS} value={picked} onChange={setPicked} />
    </OnboardingStep>
  );
}
