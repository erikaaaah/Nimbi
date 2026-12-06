import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { ChipChoice, toggle } from '@/components/app/blocks';
import { Button, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt, useTheme } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { people, type PersonId } from '@/data/hallola';

/** What went well, per kind of deal, and the example the Figma frames show filled in. */
const DEALS: Partial<Record<PersonId, { praise: string[]; picked: string[]; note: string }>> = {
  // R1 · after a swap with Dev.
  dev: {
    praise: ['On time', 'As described', 'Great communication', 'Fair trade', 'Would swap again'],
    picked: ['On time', 'As described', 'Great communication', 'Would swap again'],
    note: 'Easy meetup at Fruitvale BART. Offcuts were just as described.',
  },
  // R1 · after Rosa's commission.
  rosa: {
    praise: ['On time', 'As described', 'Great communication', 'Good quality', 'Would deal again'],
    picked: ['On time', 'As described', 'Great communication', 'Would deal again'],
    note: 'Fairy wings fit Mia perfectly. Rosa was lovely to work with.',
  },
};
const DEFAULT_PRAISE = ['On time', 'As described', 'Great communication', 'Good quality', 'Would deal again'];

/** R1 · Leave a review: stars, what went well, and a line if you like. */
export default function ReviewScreen() {
  const { with: who = 'rosa' } = useLocalSearchParams<{ with?: PersonId }>();
  const first = people[who].name.split(' ')[0];
  const deal = DEALS[who];
  const [stars, setStars] = useState(deal ? 4 : 0);
  const [picked, setPicked] = useState<string[]>(deal?.picked ?? []);
  const [note, setNote] = useState(deal?.note ?? '');

  return (
    <DsScreen topBar={<TopBar title="Review" onBack={() => (router.canGoBack() ? router.back() : router.replace('/projects'))} />}>
      <Txt variant="heading" accessibilityRole="header" style={styles.title}>
        {`How did it go with ${first}?`}
      </Txt>
      <Stars value={stars} onChange={setStars} />
      <ChipChoice options={deal?.praise ?? DEFAULT_PRAISE} value={picked} multi onChange={(o) => setPicked(toggle(picked, o))} />
      <View style={styles.field}>
        <Txt variant="label" color="inkMuted" style={styles.label}>
          Anything to add?
        </Txt>
        <Input label="Anything to add?" hideLabel value={note} onChangeText={setNote} multiline />
      </View>
      <Button label="Post review" block disabled={stars === 0} onPress={() => router.navigate('/market')} />
      <Txt variant="caption" color="inkMuted">
        {"Reviews show on both profiles once you've both left one, or after 7 days."}
      </Txt>
    </DsScreen>
  );
}

const STAR = 'M19.02 0l5.64 12.23 13.38 1.59-9.89 9.15 2.63 13.21-11.76-6.58-11.75 6.58 2.62-13.21L0 13.82l13.38-1.59L19.02 0Z';

/** Five 40 px stars. Filled = Sunbeam with a darker edge; empty = an ink outline. */
function Stars({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const { c } = useTheme();
  return (
    <View style={styles.stars} accessibilityRole="adjustable" accessibilityLabel={`Rating, ${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const on = n <= value;
        return (
          <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`} onPress={() => onChange(n)} hitSlop={4}>
            <Svg width={40} height={40} viewBox="-1 -1 40.04 40.04">
              <Path
                d={STAR}
                fill={on ? c.star : 'none'}
                stroke={on ? c.starEdge : c.ink}
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { paddingTop: space[4] },
  stars: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, height: 56 },
  field: { gap: 6 },
  label: { textTransform: 'none', letterSpacing: 0 },
});
