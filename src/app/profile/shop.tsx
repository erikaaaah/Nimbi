import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, ListRow, Panel } from '@/components/app/blocks';
import { Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { useMyProfile } from '@/lib/my-profile';

const NEEDS: { label: string; when: string; href: Href }[] = [
  { label: 'Ship Worbla to Ana', when: 'Today', href: '/profile/orders' },
  { label: "Quote Marisol's chest plate", when: 'Tonight', href: '/inbox/marisol' },
  { label: 'Swap offer from Dev', when: 'Reply', href: '/market/swap/offer' },
];

/** This month's numbers. The Figma ones are the logged-out demo; a real account starts at zero. */
const DEMO_STATS = { earned: 612, toShip: 2, openQuotes: 3 };
const NEW_STATS = { earned: 0, toShip: 0, openQuotes: 0 };

/** PR2 · Your shop: what you've earned, what needs you, and your listings. */
export default function ShopScreen() {
  const { signedIn } = useMyProfile();
  // Zeros while sign-in is still being checked, so a real account never flashes demo earnings.
  const stats = signedIn === false ? DEMO_STATS : NEW_STATS;
  return (
    <AppScreen title="Your shop" tab="profile">
      <Txt variant="label" color="inkMuted">
        This month
      </Txt>
      <View style={styles.stats}>
        <Stat value={`$${stats.earned.toLocaleString('en-US')}`} label="earned" />
        <Stat value={String(stats.toShip)} label="to ship" />
        <Stat value={String(stats.openQuotes)} label="open quotes" />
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
