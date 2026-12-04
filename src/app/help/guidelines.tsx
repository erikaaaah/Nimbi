import { router } from 'expo-router';

import { AppScreen } from '@/components/app/app-screen';
import { InfoBox } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

const RULES = [
  { title: '1 · Be kind', body: 'Give honest feedback on the work, not the person. No harassment, hate or threats.' },
  { title: '2 · Keep kids safe', body: 'Never ask a child for photos, contact details or to talk off Hallola. Fittings and messages go through a parent.' },
  { title: '3 · Keep deals on Hallola', body: 'Quote, pay and message here so deposits and balances stay protected.' },
  { title: '4 · Post your own work', body: 'Share photos you took or have permission to use. Credit the patterns and tutorials you followed.' },
  { title: '5 · Describe things honestly', body: 'List condition, materials and sizes as they are. Swaps should match their photos.' },
  { title: '6 · Meet safely', body: 'Use public places for pickups and swaps. Only share your exact address once a deal is agreed.' },
];

/** H2 · Community guidelines: the six rules, and a way to report something. */
export default function GuidelinesScreen() {
  return (
    <AppScreen title="Guidelines" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        Community guidelines
      </Txt>
      <Txt color="inkMuted">Hallola is for families and the makers who help them dress up. These six rules keep it friendly.</Txt>
      {RULES.map((r) => (
        <InfoBox key={r.title} title={r.title} lines={[r.body]} />
      ))}
      <Txt variant="caption" color="inkMuted">
        Breaking these rules can get a post removed or an account suspended.
      </Txt>
      <Button label="Report something" variant="secondary" block onPress={() => router.push('/help/report')} />
    </AppScreen>
  );
}
