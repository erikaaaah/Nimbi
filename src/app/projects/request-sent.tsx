import { router, useLocalSearchParams } from 'expo-router';

import { AppScreen } from '@/components/app/app-screen';
import { Done, FieldLabel, Panel, Steps, TextLink } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { people, type PersonId } from '@/data/hallola';

/** C3 · Request sent (Rosa) and C3s (Sam): what happens next, and nothing charged yet. */
export default function RequestSentScreen() {
  const { maker = 'rosa' } = useLocalSearchParams<{ maker?: PersonId }>();
  const first = people[maker].name.split(' ')[0];
  const reply = maker === 'sam' ? 'He usually replies within a day.' : 'She usually replies in about 3 hours.';
  return (
    <AppScreen title="Request sent" tab="projects" back={false}>
      <Done title={`Sent to ${first}`} body={`${reply} Nothing is charged until you accept a quote.`} />
      <FieldLabel>What happens next</FieldLabel>
      <Panel>
        <Steps
          steps={[
            { label: `${first} reviews your request`, date: 'Now', state: 'current' },
            { label: 'You get a quote, or questions', date: 'Usually today', state: 'todo' },
            { label: 'Accept, ask, or pass', date: 'You decide', state: 'todo' },
          ]}
        />
      </Panel>
      <Button label="See it in Projects" block onPress={() => router.navigate('/projects')} />
      <TextLink center label="Back to the Market" tone="ink" onPress={() => router.navigate('/market')} />
    </AppScreen>
  );
}
