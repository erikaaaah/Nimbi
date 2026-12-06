import { router } from 'expo-router';
import { useState } from 'react';

import { CraftPicker, OnboardingStep } from '@/components/app/onboarding';
import { saveProfile } from '@/lib/my-profile';

/** O5b · What can you make? Craft tiles; Needlework opens its skills (O5bs). Plus anything typed. */
export default function SkillsScreen() {
  const [picked, setPicked] = useState<string[]>([]);
  const next = () => {
    if (picked.length) void saveProfile({ skills: picked });
    router.push('/onboarding/learn');
  };
  return (
    <OnboardingStep
      step="4 of 7"
      title="What can you make?"
      help="Tap a craft to choose your skills. Anything we don't list, just type it."
      next={next}
      skip={next}>
      <CraftPicker value={picked} onChange={setPicked} skillSheets />
    </OnboardingStep>
  );
}
