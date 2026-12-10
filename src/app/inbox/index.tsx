import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen, BarLink } from '@/components/app/app-screen';
import { Avatar, ChipChoice, Done } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, space } from '@/constants/tokens';
import { conversationById, inbox } from '@/data/conversations';
import { people } from '@/data/hallola';
import { useChatEdits } from '@/lib/chat-edits';
import { useMyProfile } from '@/lib/my-profile';

const DEALS = ['Swap', 'Commission', 'Order'];

/** I1 · Inbox, with E2 · Empty inbox when there's nothing to show. */
export default function InboxScreen() {
  const { c } = useTheme();
  const [show, setShow] = useState('All');
  const [read, setRead] = useState<string[]>([]);
  // Signed in, Domino's commission (a stand-in) takes the place of Marisol's from the Figma demo, and Kai's swap offer takes Dev's.
  const { signedIn } = useMyProfile();
  const list = signedIn ? inbox.map((m) => (m.id === 'marisol' ? conversationById('domino') ?? m : m.id === 'dev' ? conversationById('kai-paint') ?? m : m)) : inbox;
  const deleted = useChatEdits().chats;
  const items = list.filter(
    (m) =>
      !deleted.includes(m.id) &&
      (show === 'All' ||
      (show === 'Deals' && DEALS.includes(m.tag ?? '')) ||
        (show === 'Unread' && !read.includes(m.id) && ['dev', 'marisol', 'domino', 'kai-paint'].includes(m.id))),
  );

  return (
    <AppScreen title="Inbox" right={<BarLink label="Alerts · 2" href="/notifications" strong />}>
      <ChipChoice options={['All', 'Deals', 'Unread']} value={show} onChange={setShow} />
      {items.length === 0 ? (
        <Done
          title="No messages yet"
          body="Conversations start when you request a quote, offer a swap or ask a maker about their work.">
          <Button label="Find a maker" block onPress={() => router.navigate({ pathname: '/market', params: { show: 'Commission' } })} />
          <Button label="Browse the Market" variant="secondary" block onPress={() => router.navigate('/market')} />
        </Done>
      ) : (
        items.map((m) => (
          <Pressable
            key={m.id}
            accessibilityRole="button"
            accessibilityLabel={`${people[m.with].name}, ${m.tag}. ${m.preview}. ${m.when}`}
            onPress={() => {
              setRead([...read, m.id]);
              router.push({ pathname: '/inbox/[id]', params: { id: m.id } });
            }}
            style={[styles.row, { borderBottomColor: c.border }]}>
            <Avatar person={m.with} size={44} />
            <View style={styles.flex}>
              <View style={styles.head}>
                <Txt variant="bodyStrong">{people[m.with].name}</Txt>
                {m.tag ? <Tag kind={m.tag === 'Commission' ? 'commission' : 'forSale'} label={m.tag} /> : null}
              </View>
              <Txt variant="caption" color="inkMuted" numberOfLines={2}>
                {m.preview}
              </Txt>
            </View>
            <Txt variant="caption" color="inkMuted">
              {m.when}
            </Txt>
          </Pressable>
        ))
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingVertical: space[12], borderBottomWidth: borderWidth.default },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
});
