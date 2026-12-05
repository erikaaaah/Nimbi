import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, toggle } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { people, type PersonId } from '@/data/hallola';

const PRAISE = ['On time', 'As described', 'Great communication', 'Careful with my things', 'Would deal again'];

/** R1 · Leave a review: pick what went well, add a line if you like. */
export default function ReviewScreen() {
  const { with: who = 'rosa' } = useLocalSearchParams<{ with?: PersonId }>();
  const first = people[who].name.split(' ')[0];
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  return (
    <AppScreen title="Review" tab="discover">
      <Txt variant="heading" accessibilityRole="header">
        {`How did it go with ${first}?`}
      </Txt>
      <ChipChoice options={PRAISE} value={picked} multi onChange={(o) => setPicked(toggle(picked, o))} />
      <Input
        label="Anything to add?"
        placeholder="Easy pickup, heat gun worked perfectly."
        value={note}
        onChangeText={setNote}
        multiline
      />
      <Button label="Post review" block disabled={picked.length === 0 && !note.trim()} onPress={() => router.navigate('/market')} />
      <Txt variant="caption" color="inkMuted">
        {"Reviews show on both profiles once you've both left one, or after 7 days."}
      </Txt>
    </AppScreen>
  );
}
