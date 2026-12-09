import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ChipChoice } from '@/components/app/blocks';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, space } from '@/constants/tokens';
import { type PersonId } from '@/data/hallola';
import { useMyProfile } from '@/lib/my-profile';

type Item = { who?: PersonId; name?: string; text: string; when: string; group: 'Projects' | 'Market'; href: Href };

/** Placeholder shown only to signed-in accounts, until notifications are stored per account. "Domino" is a stand-in name. */
const DOMINO: Item = { name: 'Domino', text: 'Domino asked you to make a Vigilante cosplay', when: 'Now', group: 'Projects', href: '/requests/vigilante' };

const ITEMS: Item[] = [
  { who: 'rosa', text: 'Rosa Diaz asked a question about the fairy wings', when: '2m', group: 'Projects', href: '/projects/fairy-wings' },
  { who: 'rosa', text: 'Rosa Diaz sent a quote: $48, ready Oct 29', when: '1h', group: 'Projects', href: '/projects/quote' },
  { who: 'dani', text: 'Dani Sato shipped your velvet', when: 'Yesterday', group: 'Market', href: '/market/order-placed' },
  { who: 'dev', text: 'Dev Patel reviewed your swap: 5 ★', when: 'Mon', group: 'Market', href: '/market/swap/agreed' },
];

/** N1 · Notifications. */
export default function NotificationsScreen() {
  const { c } = useTheme();
  const [show, setShow] = useState('All');
  const { signedIn } = useMyProfile();
  const items = signedIn ? [DOMINO, ...ITEMS] : ITEMS;
  return (
    <AppScreen title="Notifications">
      <ChipChoice options={['All', 'Projects', 'Market']} value={show} onChange={setShow} />
      {items.filter((i) => show === 'All' || i.group === show).map((i) => (
        <Pressable
          key={i.text}
          accessibilityRole="button"
          accessibilityLabel={`${i.text}. ${i.when}`}
          onPress={() => router.push(i.href)}
          style={[styles.row, { borderBottomColor: c.border }]}>
          <Avatar person={i.who} name={i.name} size={40} />
          <View style={styles.flex}>
            <Txt>{i.text}</Txt>
          </View>
          <Txt variant="caption" color="inkMuted">
            {i.when}
          </Txt>
        </Pressable>
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingVertical: space[12], borderBottomWidth: borderWidth.default },
});
