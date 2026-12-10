import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, Bubble, ChoiceCard, Panel, Receipt, TextLink, Thumb } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Button, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space, type } from '@/constants/tokens';
import { conversationById, type Message } from '@/data/conversations';
import { people, posts, type PersonId } from '@/data/hallola';
import { useSentQuote } from '@/lib/sent-quotes';

const REPLY: Partial<Record<PersonId, string>> = {
  rosa: 'Rosa usually replies in about 3 hours',
  sam: 'Sam usually replies within a day',
  dani: 'Dani usually replies in a few hours',
  ana: 'Ana usually replies within a day',
};

/**
 * I2 · Conversation and its variants. `new-<person>` opens a fresh conversation (I2n, I2t),
 * with the post it's about attached when opened from one (`post`),
 * which turns into I2s once sent. `offer-<person>` shows an offer you just made.
 */
export default function ConversationScreen() {
  const { id, post: postId } = useLocalSearchParams<{ id: string; post?: string }>();
  const { c } = useTheme();
  const fresh = id.startsWith('new-') || id.startsWith('offer-');
  const who = (fresh ? id.split('-')[1] : conversationById(id)?.with ?? 'rosa') as PersonId;
  const convo = fresh ? undefined : conversationById(id);
  const name = people[who].name;
  const first = name.split(' ')[0];

  const [messages, setMessages] = useState<Message[]>(
    convo?.messages ?? (id.startsWith('offer-') ? [{ mine: true, text: 'Offer sent: $38. Would you do $38 if I pick up Saturday?' }] : []),
  );
  // The post you tapped Message on, attached so the maker knows what you mean. The box starts empty.
  const post = fresh ? posts.find((p) => p.id === postId) : undefined;
  const [draft, setDraft] = useState('');
  const [attached, setAttached] = useState(!!post);
  const [menu, setMenu] = useState(false);
  const quote = useSentQuote(id);
  const sentFresh = fresh && messages.some((m) => m.mine);

  const send = () => {
    const t = draft.trim();
    if (!t) return;
    setMessages([...messages, { mine: true, text: t }]);
    setDraft('');
  };

  return (
    <AppScreen
      title={name}
      titleNode={
        <>
          <Avatar person={who} size={28} />
          <Txt variant="bodyStrong" numberOfLines={1}>
            {name}
          </Txt>
        </>
      }
      right={
        <Pressable accessibilityRole="button" accessibilityLabel="More" onPress={() => setMenu(true)} hitSlop={12}>
          <Txt variant="headingSmall">⋯</Txt>
        </Pressable>
      }
      footer={
        <View style={styles.composer}>
          <TextInput
            accessibilityLabel="Message"
            placeholder={fresh && !sentFresh ? `Write a message to ${first}…` : 'Write a message…'}
            placeholderTextColor={c.inkMuted}
            value={draft}
            onChangeText={setDraft}
            multiline
            style={[type.body, styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: c.border }]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            aria-disabled={!draft.trim()}
            disabled={!draft.trim()}
            onPress={send}
            style={[styles.send, { backgroundColor: draft.trim() ? c.accent : c.disabled }]}>
            <Txt variant="bodyStrong" style={{ color: draft.trim() ? c.onAccent : c.inkDisabled }}>
              ↑
            </Txt>
          </Pressable>
        </View>
      }>
      {convo?.view ? <Tag kind="commission" label={convo.view} /> : null}

      {convo?.context?.kind === 'request' ? (
        <Panel>
          <Tag kind="forSale" label={convo.context.label} />
          <Txt variant="headingSmall">{convo.context.title}</Txt>
          <Receipt boxed={false} rows={convo.context.rows} />
          {/* Domino's stand-in gets its own quote form (K4 with Domino's details). */}
          <Button label={quote ? 'Update quote' : convo.context.action} block onPress={() => router.push(convo.id === 'domino' ? { pathname: '/requests/quote', params: { for: 'domino' } } : '/requests/quote')} />
        </Panel>
      ) : convo?.context?.kind === 'about' ? (
        <Panel>
          <Tag kind="forSale" label={convo.context.label} />
          <Txt variant="bodyStrong">{convo.context.title}</Txt>
          <Txt variant="caption" color="inkMuted">
            {convo.context.detail}
          </Txt>
        </Panel>
      ) : null}

      {attached && post ? (
        <Panel>
          <Txt variant="label" color="inkMuted">
            Attached
          </Txt>
          <View style={styles.attach}>
            <Thumb label={post.imageLabel} image={post.image} size={64} />
            <View style={styles.flex}>
              <Txt variant="bodyStrong">{post.title}</Txt>
              <Txt variant="caption" color="inkMuted" numberOfLines={3}>
                {post.blurb}
              </Txt>
            </View>
          </View>
          <View style={styles.links}>
            <TextLink label="View post" underline={false} onPress={() => router.push({ pathname: '/discover/post/[id]', params: { id: post.id } })} />
            <TextLink label="Remove" underline={false} tone="inkMuted" onPress={() => setAttached(false)} />
          </View>
        </Panel>
      ) : null}

      {fresh && !sentFresh ? (
        <Panel tone="note">
          <Txt variant="bodyStrong">Helpful to mention</Txt>
          <Txt variant="caption">{"· What you'd like made, and any changes"}</Txt>
          <Txt variant="caption">{"· Who it's for (pick a fit model to share sizes)"}</Txt>
          <Txt variant="caption">· When you need it</Txt>
          <Txt variant="caption">· A rough budget</Txt>
          <TextLink
            label="Or skip ahead: Request a quote ›"
            underline={false}
            onPress={() => router.push({ pathname: '/projects/request', params: { maker: who } })}
          />
        </Panel>
      ) : null}

      {messages.map((m, i) => (
        <Bubble key={i} mine={m.mine} text={m.text} />
      ))}

      {/* The quote you sent from K4, as the last thing in the thread. */}
      {quote ? (
        <>
          <View style={styles.quote}>
            <Panel>
              <Tag kind="commission" label="Quote sent" />
              <Receipt
                boxed={false}
                rows={[
                  { label: 'Total', value: quote.total, strong: true },
                  ...(quote.deposit ? [{ label: 'Deposit', value: quote.deposit }] : []),
                  ...(quote.ready ? [{ label: 'Ready by', value: quote.ready }] : []),
                  ...(quote.fit ? [{ label: 'Fit', value: quote.fit }] : []),
                ]}
              />
              {quote.note ? <Txt>{quote.note}</Txt> : null}
              {quote.sketches.length ? (
                <View style={styles.sketches}>
                  {quote.sketches.map((uri, i) => (
                    <View key={uri} style={[styles.sketch, { borderColor: c.border, backgroundColor: c.subtle }]}>
                      <Image source={{ uri }} style={styles.fill} resizeMode="cover" accessibilityLabel={`Sketch ${i + 1}`} />
                    </View>
                  ))}
                </View>
              ) : null}
            </Panel>
          </View>
          <Txt variant="caption" color="inkMuted" style={styles.sent}>
            {`Quote sent · ${first} can accept it or ask for changes.`}
          </Txt>
        </>
      ) : null}

      {sentFresh ? (
        <Txt variant="caption" color="inkMuted">
          {`Sent · ${REPLY[who] ?? `${first} usually replies within a day`}. We'll let you know.`}
        </Txt>
      ) : null}
      {fresh ? (
        <Txt variant="caption" color="inkMuted">
          Keep payments on Hallola so your deposit is protected.
        </Txt>
      ) : null}

      <Sheet visible={menu} onClose={() => setMenu(false)}>
        <ChoiceCard title="View profile" onPress={() => { setMenu(false); router.push({ pathname: '/profile/maker/[id]', params: { id: who } }); }} />
        {convo?.context?.kind === 'request' ? (
          <ChoiceCard title="Write a quote" onPress={() => { setMenu(false); router.push(id === 'domino' ? { pathname: '/requests/quote', params: { for: 'domino' } } : '/requests/quote'); }} />
        ) : null}
        <ChoiceCard title="Mute notifications" onPress={() => setMenu(false)} />
        <ChoiceCard title="Report or block" onPress={() => { setMenu(false); router.push('/help/report'); }} />
      </Sheet>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: space[8] },
  input: { flex: 1, minHeight: 44, maxHeight: 120, borderWidth: borderWidth.default, borderRadius: radius.medium, paddingHorizontal: space[12], paddingVertical: space[8] },
  send: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  attach: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  links: { flexDirection: 'row', gap: space[16] },
  quote: { alignSelf: 'flex-end', width: '85%' },
  sent: { alignSelf: 'flex-end' },
  sketches: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  sketch: { width: 72, height: 72, borderRadius: radius.medium, borderWidth: borderWidth.default, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
});
