import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, Panel } from '@/components/app/blocks';
import { Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const REVIEWS = [
  { who: 'Rosa Diaz', kind: 'Commission', text: "Made Leo's wings early, and they survived a whole parade." },
  { who: 'Marisol M.', kind: 'Commission', text: 'The chest plate survived a whole birthday party.' },
  { who: 'Dev Patel', kind: 'Swap', text: 'Easy swap, great paint.' },
  {
    who: 'Theo R.',
    kind: 'Commission',
    text: 'The helmet looked great, but it arrived a week late and missed the convention I ordered it for.',
    reply: "You're right, I misjudged the paint curing time. I've added a week to my turnaround so it doesn't happen again.",
  },
  { who: 'Nico S.', kind: 'Order', text: 'Paint chipped on the shoulder pieces after one wear. Sam fixed them for free, though.' },
];

/** PR4 · Reviews: the rating, what people praise, and every review with Sam's replies. */
export default function ReviewsScreen() {
  return (
    <AppScreen title="Reviews" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        4.3 ★ from 11 reviews
      </Txt>
      <View style={styles.wrap}>
        {['On time · 9', 'As described · 10', 'Great communication · 8'].map((t) => (
          <Tag key={t} kind="forSale" label={t} />
        ))}
      </View>
      {REVIEWS.map((r) => (
        <Panel key={r.who}>
          <View style={styles.head}>
            <Avatar name={r.who} size={36} />
            <View style={styles.flex}>
              <Txt variant="bodyStrong">{r.who}</Txt>
              <Txt variant="caption" color="inkMuted">
                {r.kind}
              </Txt>
            </View>
            <Txt variant="caption" accessibilityLabel="Five stars">
              ★★★★★
            </Txt>
          </View>
          <Txt>{r.text}</Txt>
          {r.reply ? (
            <Panel tone="note">
              <Txt variant="caption">{`Sam replied: ${r.reply}`}</Txt>
            </Panel>
          ) : null}
        </Panel>
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
});
