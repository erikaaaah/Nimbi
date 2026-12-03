import { router } from 'expo-router';
import { useState } from 'react';

import { OnboardingStep, OptionList } from '@/components/app/onboarding';

const GOALS = [
  { title: 'Get a costume made', body: 'Find a maker and commission it' },
  { title: 'Make it myself, with help', body: "Plans, tips and makers who'll guide you" },
  { title: 'Sell or take commissions', body: "Open a shop when you're ready" },
  { title: 'Swap materials', body: 'Trade leftovers with other makers' },
];

/** O4 · What would you like to do? Pick any. */
export default function GoalsScreen() {
  const [picked, setPicked] = useState<string[]>([]);
  const next = () => router.push('/onboarding/level');
  return (
    <OnboardingStep
      step="2 of 7"
      title="What would you like to do?"
      help="Pick any. Most people do a bit of everything, and you can change this anytime."
      next={next}
      canNext={picked.length > 0}
      skip={next}>
      <OptionList options={GOALS} value={picked} onChange={setPicked} multi />
    </OnboardingStep>
  );
}
