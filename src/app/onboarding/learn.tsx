import { router } from 'expo-router';
import { useState } from 'react';

import { CraftPicker, OnboardingStep } from '@/components/app/onboarding';

/** O5c · What would you like to learn? Optional. */
export default function LearnScreen() {
  const [picked, setPicked] = useState<string[]>([]);
  const next = () => router.push('/onboarding/location');
  return (
    <OnboardingStep
      step="5 of 7"
      title="What would you like to learn?"
      help="Optional. We'll show you tutorials and makers who teach it."
      next={next}
      skip={next}>
      <CraftPicker value={picked} onChange={setPicked} />
    </OnboardingStep>
  );
}
