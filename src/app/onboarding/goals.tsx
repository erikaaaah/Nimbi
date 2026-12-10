import { router } from 'expo-router';
import { useState } from 'react';

import { GOALS, OnboardingStep, OptionList } from '@/components/app/onboarding';
import { saveProfile } from '@/lib/my-profile';

/** O4 · What would you like to do? Pick any. */
export default function GoalsScreen() {
  const [picked, setPicked] = useState<string[]>([]);
  // Saved to your account: Discover's For you leans toward what you want to do.
  const next = () => {
    if (picked.length) void saveProfile({ goals: picked });
    router.push('/onboarding/level');
  };
  return (
    <OnboardingStep
      step="2 of 7"
      title="What would you like to do?"
      help="Pick any. Most people do a bit of everything, and you can change this anytime."
      next={next}
      skip={next}>
      <OptionList options={GOALS} value={picked} onChange={setPicked} multi />
    </OnboardingStep>
  );
}
