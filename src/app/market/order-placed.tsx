import { router, useLocalSearchParams } from 'expo-router';

import { AppScreen } from '@/components/app/app-screen';
import { Done, Panel, Steps } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { listingById, people } from '@/data/hallola';

/** B2 · Order placed: paid, when it ships, when it arrives, and when the seller gets paid. */
export default function OrderPlacedScreen() {
  const { id = 'velvet' } = useLocalSearchParams<{ id?: string }>();
  const l = listingById(id);
  const first = people[l.seller].name.split(' ')[0];
  return (
    <AppScreen title="Order" tab="discover">
      <Done title="Order placed" body={`${first} ships within 2 days. We'll tell you when it's on its way.`} />
      <Panel>
        <Steps
          steps={[
            { label: 'Paid', date: '✓', state: 'done' },
            { label: `${first} ships it`, date: 'Wed', state: 'current' },
            { label: 'Arrives', date: 'Fri–Sat', state: 'todo' },
            { label: `Confirm it arrived, ${first} gets paid`, date: 'Then', state: 'todo' },
          ]}
        />
      </Panel>
      <Button label={`Message ${first}`} variant="secondary" block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${l.seller}` } })} />
      <Button label="Back to the Market" variant="link" onPress={() => router.navigate('/market')} style={{ alignSelf: 'center' }} />
    </AppScreen>
  );
}
