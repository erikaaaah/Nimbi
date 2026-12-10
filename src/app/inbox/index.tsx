import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen, BarLink } from '@/components/app/app-screen';
import { Avatar, ChipChoice, Done } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, space } from '@/constants/tokens';
import { conversationById, inbox, type Message } from '@/data/conversations';
import { people, type PersonId } from '@/data/hallola';
import { useChatEdits } from '@/lib/chat-edits';
import { useMyChats, type MyChat } from '@/lib/my-chats';
import { useMyProfile } from '@/lib/my-profile';

const DEALS = ['Swap', 'Commission', 'Order', 'Buying'];

/** What a chat's last message says, for its Inbox row. */
const lastLine = (m?: Message) =>
  !m ? '' : m.meet ? `Invite to meet · ${m.meet.when}` : m.checkout ? 'Sent a checkout link' : `${m.mine ? 'You: ' : ''}${m.text}`;

/** Like the other rows: "Now", "5m", "3h", then "Dec 9". */
const whenSaid = (t: number) => {
  const minutes = Math.floor((Date.now() - t) / 60000);
  if (minutes < 1) return 'Now';
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h`;
  return new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric' });
};

type Row = { key: string; with: PersonId; tag?: string; preview: string; when: string; open: () => void };
const chatRow = (c: MyChat): Row => ({
  key: c.key,
  with: c.who as PersonId,
  tag: c.piece ? (c.ask === 'buy' ? 'Buying' : c.piece) : undefined,
  preview: lastLine(c.messages[c.messages.length - 1]),
  when: whenSaid(c.updated),
  open: () => router.push({ pathname: '/inbox/[id]', params: { id: c.id, post: c.post ?? '', piece: c.piece ?? '', price: c.price ?? '', ask: c.ask } }),
});

/** I1 · Inbox, with E2 · Empty inbox when there's nothing to show. */
export default function InboxScreen() {
  const { c } = useTheme();
  const [show, setShow] = useState('All');
  const [read, setRead] = useState<string[]>([]);
  // Signed in, Kai's swap offer to mj__rose takes the place of Dev's from the Figma demo.
  const { signedIn } = useMyProfile();
  const list = signedIn ? inbox.map((m) => (m.id === 'dev' ? conversationById('kai-paint') ?? m : m)) : inbox;
  const deleted = useChatEdits().chats;
  // Chats you started (asking about a post or a piece) come first, newest first.
  const mine = useMyChats().chats.map(chatRow).filter((r) => show === 'All' || (show === 'Deals' && r.tag === 'Buying'));
  const items = list.filter(
    (m) =>
      !deleted.includes(m.id) &&
      (show === 'All' ||
      (show === 'Deals' && DEALS.includes(m.tag ?? '')) ||
        (show === 'Unread' && !read.includes(m.id) && ['dev', 'kai-paint'].includes(m.id))),
  );

  return (
    <AppScreen title="Inbox" right={<BarLink label="Alerts · 2" href="/notifications" strong />}>
      <ChipChoice options={['All', 'Deals', 'Unread']} value={show} onChange={setShow} />
      {items.length + mine.length === 0 ? (
        <Done
          title="No messages yet"
          body="Conversations start when you request a quote, offer a swap or ask a maker about their work.">
          <Button label="Find a maker" block onPress={() => router.navigate({ pathname: '/market', params: { show: 'Commission' } })} />
          <Button label="Browse the Market" variant="secondary" block onPress={() => router.navigate('/market')} />
        </Done>
      ) : (
        [
          ...mine,
          ...items.map(
            (m): Row => ({
              key: m.id,
              with: m.with,
              tag: m.tag,
              preview: m.preview ?? '',
              when: m.when ?? '',
              open: () => {
                setRead([...read, m.id]);
                router.push({ pathname: '/inbox/[id]', params: { id: m.id } });
              },
            }),
          ),
        ].map((m) => (
          <Pressable
            key={m.key}
            accessibilityRole="button"
            accessibilityLabel={[people[m.with].name, m.tag, m.preview, m.when].filter(Boolean).map((x) => x!.replace(/\.$/, '')).join('. ')}
            onPress={m.open}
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
