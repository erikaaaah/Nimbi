import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, Bubble, ChoiceCard, FieldLabel, ListRow, Panel, Receipt, TextLink, Thumb } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Button, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space, type } from '@/constants/tokens';
import { conversationById, deals, scripted, type MeetInvite, type Message, type QuoteCard, type ReviewCard } from '@/data/conversations';
import { money, people, posts, type PersonId } from '@/data/hallola';
import { deleteChat, deleteMessage, useChatEdits } from '@/lib/chat-edits';
import { getChat, loadChats, removeChat as forgetChat, saveChat } from '@/lib/my-chats';
import { updateProject, useMyProjects, type MyProject } from '@/lib/my-projects';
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
  const { id, post: postId, piece, price, ask = 'buy' } = useLocalSearchParams<{ id: string; post?: string; piece?: string; price?: string; ask?: string }>();
  const { c } = useTheme();
  const fresh = id.startsWith('new-') || id.startsWith('offer-');
  const who = (fresh ? id.split('-')[1] : conversationById(id)?.with ?? 'rosa') as PersonId;
  const convo = fresh ? undefined : conversationById(id);
  const name = people[who].name;
  const first = name.split(' ')[0];

  // Each message keeps its place in the conversation as written (`origin`), so a deleted one stays deleted.
  const keepKey = `${id}:${piece ?? ''}:${ask}`;
  const [all, setMessages] = useState<(Message & { origin?: number })[]>(
    () =>
      (fresh ? getChat(keepKey)?.messages : undefined) ??
      convo?.messages.map((m, origin) => ({ ...m, origin })) ??
      (id.startsWith('offer-') ? [{ mine: true, text: 'Offer sent: $38. Would you do $38 if I pick up Saturday?' }] : []),
  );
  // A new chat you started is saved to your Inbox once you've sent something, and picks up where you left off.
  const step = useRef(getChat(keepKey)?.step ?? 0);
  const restored = useRef(!!getChat(keepKey));
  useEffect(() => {
    if (!fresh || restored.current) return;
    // Opened before your chats were read from the phone: fill them in once they are.
    loadChats().then(() => {
      const saved = getChat(keepKey);
      if (!saved || restored.current) return;
      restored.current = true;
      step.current = saved.step;
      setMessages((now) => (now.some((m) => m.mine) ? now : saved.messages));
    });
  }, [fresh, keepKey]);
  useEffect(() => {
    if (!fresh || !all.some((m) => m.mine)) return;
    restored.current = true;
    saveChat({ key: keepKey, id, who, post: postId, piece, price, ask, messages: all, step: step.current, updated: Date.now() });
  }, [fresh, keepKey, all, id, who, postId, piece, price, ask]);
  const edits = useChatEdits();
  const gone = edits.messages[id] ?? [];
  const messages = all.filter((m) => m.origin === undefined || !gone.includes(m.origin));
  // Hold one of your messages: Delete it. The ⋯ menu: Delete the whole chat. Both ask first.
  const [holding, setHolding] = useState<number | null>(null);
  const [deletingChat, setDeletingChat] = useState(false);
  const removeHeld = () => {
    const m = holding === null ? undefined : messages[holding];
    setHolding(null);
    if (!m) return;
    if (m.origin !== undefined) deleteMessage(id, m.origin);
    else setMessages((list) => list.filter((x) => x !== m));
  };
  const removeChat = async () => {
    setDeletingChat(false);
    if (fresh) await forgetChat(keepKey);
    else await deleteChat(id);
    if (router.canGoBack()) router.back();
    else router.replace('/inbox');
  };
  // The post you tapped Message on, attached so the maker knows what you mean. The box starts empty.
  const post = fresh ? posts.find((p) => p.id === postId) : undefined;
  const [draft, setDraft] = useState('');
  const [attached, setAttached] = useState(!!post);
  const [menu, setMenu] = useState(false);

  // ⋯ → Invite to collaborate: pick one of your projects, then the piece, and they're on it.
  const { projects } = useMyProjects();
  const [inviting, setInviting] = useState(false);
  const [inviteTo, setInviteTo] = useState<MyProject | null>(null);
  const [invited, setInvited] = useState<{ project: MyProject; piece: string } | null>(null);
  const closeInvite = () => {
    setInviting(false);
    setInviteTo(null);
    setInvited(null);
  };
  const invite = async (p: MyProject, index: number) => {
    const pieces = p.pieces.map((x, i) => (i === index ? { ...x, how: 'Collaborate' as const, with: [...(x.with ?? []).filter((w) => w !== who), who] } : x));
    await updateProject(p.id, { pieces });
    const name = p.pieces[index].name;
    setInvited({ project: { ...p, pieces }, piece: name });
    setMessages((list) => [...list, { mine: true, text: `I invited you to collaborate on the ${name.toLowerCase()} in my project, ${p.name}.` }]);
    timers.current.push(setTimeout(() => setTyping(true), 700));
    timers.current.push(
      setTimeout(() => {
        setTyping(false);
        setMessages((list) => [...list, { mine: false, text: "Yay, I'd love to! I just joined 🧚" }]);
      }, 2600),
    );
  };
  // Your answer to an invite to meet.
  const answerMeet = (m: Message, answer: NonNullable<MeetInvite['answer']>) => {
    setMessages((list) => list.map((x) => (x === m && x.meet ? { ...x, meet: { ...x.meet, answer } } : x)));
    if (answer === 'another time') setDraft('Could we do another time? ');
  };
  const sentQuote = useSentQuote(id);
  // A quote already in the thread stays where it was sent, as history. One sent from this phone
  // (K4) comes after it, unless it's the same quote.
  const lastQuote = messages.findLastIndex((m) => m.quote);
  const past = lastQuote >= 0 ? messages[lastQuote].quote : undefined;
  const quote = sentQuote && !(past && sameQuote(past, sentQuote)) ? sentQuote : null;
  const quoted = !!quote || lastQuote >= 0;
  const sentFresh = fresh && messages.some((m) => m.mine);

  // Asking about a piece with a demo script: they write back a moment after each message you send.
  const script = piece ? scripted[`${who}:${piece}:${ask}`] : undefined;
  const [typing, setTyping] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = () => {
    const t = draft.trim();
    if (!t) return;
    setMessages((all) => [...all, { mine: true, text: t }]);
    setDraft('');
    const replies = script?.[step.current];
    if (!replies) return;
    step.current += 1;
    timers.current.push(setTimeout(() => setTyping(true), 700));
    replies.forEach((r, n) =>
      timers.current.push(
        setTimeout(() => {
          setMessages((all) => [...all, { ...r, mine: false }]);
          setTyping(n < replies.length - 1);
        }, 2600 + n * 1400),
      ),
    );
  };
  const theyReplied = messages.length > 0 && !messages[messages.length - 1].mine;

  return (
    <AppScreen
      stickToEnd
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
          <Button label={quoted ? 'Update quote' : convo.context.action} block onPress={() => router.push(convo.id === 'domino' ? { pathname: '/requests/quote', params: { for: 'domino' } } : '/requests/quote')} />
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
              {piece ? (
                <Txt variant="caption" color="inkMuted">
                  {ask === 'how' ? `${piece} · asking how it was made` : price ? `${piece} · $${price}` : piece}
                </Txt>
              ) : (
                <Txt variant="caption" color="inkMuted" numberOfLines={3}>
                  {post.blurb}
                </Txt>
              )}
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

      {messages.map((m, i) =>
        m.review ? (
          <ReviewBubble key={i} review={m.review} mine={m.mine} from={first} />
        ) : m.meet ? (
          <MeetBubble key={i} meet={m.meet} from={first} onAnswer={(a) => answerMeet(m, a)} />
        ) : m.checkout && deals[m.checkout] ? (
          <CheckoutBubble key={i} deal={m.checkout} />
        ) : m.quote ? (
          <QuoteBubble key={i} quote={m.quote} caption={!quote && i === lastQuote && i === messages.length - 1 ? first : undefined} />
        ) : (
          <Bubble
            key={i}
            mine={m.mine}
            text={m.text}
            image={m.image}
            imageLabel={m.imageLabel}
            images={m.images}
            onLongPress={m.mine ? () => setHolding(i) : undefined}
          />
        ),
      )}

      {/* The quote you sent from K4, as the last thing in the thread. */}
      {quote ? <QuoteBubble quote={quote} sketches={quote.sketches} caption={first} /> : null}

      {typing ? (
        <Txt variant="caption" color="inkMuted" accessibilityLiveRegion="polite">
          {`${first} is typing…`}
        </Txt>
      ) : null}

      {sentFresh && !typing && !theyReplied ? (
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
        <ChoiceCard
          title={`Invite ${first} to collaborate`}
          body="Add them to a piece of one of your projects"
          onPress={() => {
            setMenu(false);
            setInviting(true);
          }}
        />
        <ChoiceCard title="Mute notifications" onPress={() => setMenu(false)} />
        <ChoiceCard
          title="Delete chat"
          body="Removes it from your Inbox"
          onPress={() => {
            setMenu(false);
            setDeletingChat(true);
          }}
        />
        <ChoiceCard title="Report or block" onPress={() => { setMenu(false); router.push('/help/report'); }} />
      </Sheet>

      <Sheet
        visible={inviting}
        onClose={closeInvite}
        center
        title={invited ? `${first} is on your ${invited.piece.toLowerCase()}` : inviteTo ? `Which piece of ${inviteTo.name}?` : `Invite ${first} to collaborate`}
        note={invited ? `It's marked as making it together, with ${first} on it.` : inviteTo ? undefined : 'Choose the project, then the piece you want to make together.'}>
        {invited ? (
          <>
            <Button
              label="Open the project"
              block
              onPress={() => {
                const p = invited.project;
                closeInvite();
                router.push({ pathname: '/projects/look-board', params: { fresh: '1', project: p.id, name: p.name, model: p.who ?? '', pieces: p.pieces.map((x) => x.name).join('|') } });
              }}
            />
            <TextLink center label="Back to the chat" onPress={closeInvite} />
          </>
        ) : inviteTo ? (
          <>
            <FieldLabel>Pieces</FieldLabel>
            {inviteTo.pieces.map((x, i) => (
              <ListRow key={`${x.name}${i}`} label={x.name} value={x.with?.includes(who) ? `${first} is on it` : undefined} onPress={() => invite(inviteTo, i)} />
            ))}
            <TextLink center label="Back" onPress={() => setInviteTo(null)} />
          </>
        ) : projects.length ? (
          <>
            <FieldLabel>Your projects</FieldLabel>
            {projects.map((p) => (
              <ListRow key={p.id} label={p.name} value={`${p.pieces.length} ${p.pieces.length === 1 ? 'piece' : 'pieces'}`} onPress={() => setInviteTo(p)} />
            ))}
          </>
        ) : (
          <>
            <Txt color="inkMuted">{"You don't have a project yet. Start one, then invite them to a piece."}</Txt>
            <Button label="Start a project" block onPress={() => { closeInvite(); router.push('/create/start-project'); }} />
          </>
        )}
      </Sheet>

      <Sheet visible={holding !== null} onClose={() => setHolding(null)} center title="Delete this message?" note={`It comes out of this chat on your phone. ${first} may still have a copy.`}>
        {holding !== null && messages[holding]?.text ? (
          <Txt color="inkMuted" numberOfLines={3}>
            {`"${messages[holding].text}"`}
          </Txt>
        ) : null}
        <Button label="Delete message" block onPress={removeHeld} />
        <TextLink center label="Keep it" onPress={() => setHolding(null)} />
      </Sheet>

      <Sheet visible={deletingChat} onClose={() => setDeletingChat(false)} center title={`Delete your chat with ${first}?`} note={`It comes out of your Inbox. ${first} may still have a copy.`}>
        <Button label="Delete chat" block onPress={removeChat} />
        <TextLink center label="Keep it" onPress={() => setDeletingChat(false)} />
      </Sheet>
    </AppScreen>
  );
}

const sameQuote = (a: QuoteCard, b: QuoteCard) => a.total === b.total && (a.ready ?? '') === (b.ready ?? '') && (a.fit ?? '') === (b.fit ?? '');

/** A quote the maker sent, as a card on the maker's side of the thread. `caption` names the buyer under the latest one. */
function QuoteBubble({ quote, sketches = [], caption }: { quote: QuoteCard; sketches?: string[]; caption?: string }) {
  const { c } = useTheme();
  return (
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
          {sketches.length ? (
            <View style={styles.sketches}>
              {sketches.map((uri, i) => (
                <View key={uri} style={[styles.sketch, { borderColor: c.border, backgroundColor: c.subtle }]}>
                  <Image source={{ uri }} style={styles.fill} resizeMode="cover" accessibilityLabel={`Sketch ${i + 1}`} />
                </View>
              ))}
            </View>
          ) : null}
        </Panel>
      </View>
      {caption ? (
        <Txt variant="caption" color="inkMuted" style={styles.sent}>
          {`Quote sent · ${caption} can accept it or ask for changes.`}
        </Txt>
      ) : null}
    </>
  );
}

/** An invite to meet: what for, when and where. Accept, or ask for another time. */
function MeetBubble({ meet, from, onAnswer }: { meet: MeetInvite; from: string; onAnswer: (a: NonNullable<MeetInvite['answer']>) => void }) {
  return (
    <View style={styles.review}>
      <Panel>
        <Tag kind="commission" label="Invite to meet" />
        <Txt variant="bodyStrong">{meet.about}</Txt>
        <Receipt
          boxed={false}
          rows={[
            { label: 'When', value: meet.when },
            { label: 'Where', value: meet.where },
            { label: 'With', value: from },
          ]}
        />
        {meet.answer === 'yes' ? (
          <Txt variant="bodyStrong" accessibilityLiveRegion="polite">{`✓ You're meeting ${from} ${meet.when.split(' · ')[0]} at ${meet.when.split(' · ')[1] ?? ''}`}</Txt>
        ) : meet.answer === 'another time' ? (
          <Txt color="inkMuted">{`You asked ${from} for another time.`}</Txt>
        ) : (
          <>
            <Button label="Accept" block onPress={() => onAnswer('yes')} />
            <TextLink center label="Suggest another time" onPress={() => onAnswer('another time')} />
          </>
        )}
      </Panel>
    </View>
  );
}

/** A checkout link the maker sends once you agree a price: the piece, the price, and Check out. */
function CheckoutBubble({ deal: dealId }: { deal: string }) {
  const deal = deals[dealId];
  return (
    <View style={styles.review}>
      <Panel>
        <Tag kind="done" label="Checkout link" />
        <View style={styles.attach}>
          <Image source={deal.image} style={styles.dealPhoto} resizeMode="cover" accessibilityLabel={deal.title} />
          <View style={styles.flex}>
            <Txt variant="bodyStrong">{deal.title}</Txt>
            <Txt variant="caption" color="inkMuted">
              {`${money(deal.price)} · ${deal.ships}`}
            </Txt>
          </View>
        </View>
        <Button label={`Check out · ${money(deal.price)}`} block onPress={() => router.push({ pathname: '/market/checkout', params: { deal: deal.id } })} />
      </Panel>
    </View>
  );
}

const STAR = 'M19.02 0l5.64 12.23 13.38 1.59-9.89 9.15 2.63 13.21-11.76-6.58-11.75 6.58 2.62-13.21L0 13.82l13.38-1.59L19.02 0Z';

/** A review from the other person (R1), as a card in the thread: stars, what went well, and their note. */
function ReviewBubble({ review, mine, from }: { review: ReviewCard; mine: boolean; from: string }) {
  const { c } = useTheme();
  return (
    <View style={[styles.review, { alignSelf: mine ? 'flex-end' : 'flex-start' }]}>
      <Panel>
        <Tag kind="done" label={mine ? 'Review sent' : `Review from ${from}`} />
        <View style={styles.stars} accessible accessibilityLabel={`${review.stars} of 5 stars`}>
          {[1, 2, 3, 4, 5].map((n) => {
            const on = n <= review.stars;
            return (
              <Svg key={n} width={24} height={24} viewBox="-1 -1 40.04 40.04">
                <Path d={STAR} fill={on ? c.star : 'none'} stroke={on ? c.starEdge : c.ink} strokeWidth={1.5} strokeLinejoin="round" />
              </Svg>
            );
          })}
        </View>
        {review.praise?.length ? <Txt variant="caption">{review.praise.join(' · ')}</Txt> : null}
        {review.note ? <Txt>{review.note}</Txt> : null}
      </Panel>
    </View>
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
  review: { width: '85%' },
  stars: { flexDirection: 'row', gap: space[4] },
  sent: { alignSelf: 'flex-end' },
  sketches: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  sketch: { width: 72, height: 72, borderRadius: radius.medium, borderWidth: borderWidth.default, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  dealPhoto: { width: 64, height: 64, borderRadius: radius.medium },
});
