import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, ListRow, Panel } from '@/components/app/blocks';
import { Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const NEEDS: { label: string; when: string; href: Href }[] = [
  { label: 'Ship Worbla to Ana', when: 'Today', href: '/profile/orders' },
  { label: "Quote Marisol's chest plate", when: 'Tonight', href: '/inbox/marisol' },
  { label: 'Swap offer from Dev', when: 'Reply', href: '/market/swap/offer' },
];

/** PR2 · Your shop: what you've earned, what needs you, and your listings. */
export default function ShopScreen() {
  return (
    <AppScreen title="Your shop" tab="profile">
      <Txt variant="label" color="inkMuted">
        This month
      </Txt>
      <View style={styles.stats}>
        <Stat value="$612" label="earned" />
        <Stat value="2" label="to ship" />
        <Stat value="3" label="open quotes" />
      </View>
      <ListRow label="Requests" value="1 new" href="/requests" />
      <FieldLabel>Needs you</FieldLabel>
      <View>
        {NEEDS.map((n) => (
          <ListRow key={n.label} label={n.label} trailing={<Tag kind="new" label={n.when} />} onPress={() => router.push(n.href)} />
        ))}
      </View>
      <FieldLabel>Your listings</FieldLabel>
      <View>
        <ListRow label="For sale" value="4" href={{ pathname: '/market', params: { show: 'For sale' } }} />
        <ListRow label="Swap" value="2" href={{ pathname: '/market', params: { show: 'Swap' } }} />
        <ListRow label="Open orders" href="/profile/orders" />
        <ListRow label="Payouts and settings" href="/profile/settings" />
      </View>
    </AppScreen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Panel style={styles.stat}>
      <Txt variant="heading">{value}</Txt>
      <Txt variant="caption" color="inkMuted">
        {label}
      </Txt>
    </Panel>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: space[8] },
  stat: { flex: 1, gap: 0, alignItems: 'center' },
});
