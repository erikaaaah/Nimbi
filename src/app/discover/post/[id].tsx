import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, Byline, Panel, TextLink } from '@/components/app/blocks';
import { Comments } from '@/components/app/comments';
import { ZoomablePhoto } from '@/components/app/photo-viewer';
import { SaveSheet, savedPlaces } from '@/components/app/save-sheet';
import { Button, Tag, type TagKind } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { people, postById, postDetail, type PersonId } from '@/data/hallola';
import { detailsFor, type PostDetails, type PostPiece } from '@/data/post-details';
import { useSaves } from '@/lib/saves';

/**
 * D2 · Post detail (also D2b, D2m, D2o): the costume, who it was made for and with, each piece with
 * its time, materials and tools, and whether it's for sale as a set or piece by piece.
 */
export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = postById(id);
  const [saving, setSaving] = useState(false);
  const mySaves = useSaves().saves.filter((s) => s.postId === post.id);
  const maker = people[post.author].name.split(' ')[0];
  const details = detailsFor(post.id);

  return (
    <AppScreen title="Post" tab="discover">
      <Byline
        person={post.author}
        detail={postDetail(post)}
        onPress={() => router.push({ pathname: '/profile/maker/[id]', params: { id: post.author } })}
      />
      <ZoomablePhoto image={post.image} label={post.imageLabel} height={post.image ? 440 : 300} fit={{ min: 0.66, max: 2 }} />
      {post.credit ? (
        <Txt variant="caption" color="inkMuted">
          {post.credit}
        </Txt>
      ) : null}

      <View style={styles.head}>
        {post.kind || details ? (
          <View style={styles.tags}>
            {post.kind ? <Tag kind="forSale" label={post.kind} /> : null}
            {details ? tagsFor(details).map((t) => <Tag key={t.label} kind={t.kind} label={t.label} />) : null}
          </View>
        ) : null}
        <Txt variant="headingSmall" accessibilityRole="header">
          {post.title}
        </Txt>
      </View>
      {post.note ? (
        <Panel tone="note">
          <Txt variant="caption">{post.note}</Txt>
        </Panel>
      ) : null}
      <Txt>{post.description}</Txt>

      {details ? (
        <>
          <About details={details} maker={maker} level={post.level} />
          {details.sale ? <Sale details={details} maker={maker} author={post.author} postId={post.id} /> : null}
          <View style={styles.section}>
            <Txt variant="bodyStrong" accessibilityRole="header">
              {details.pieces.length === 1 ? 'The piece' : `Pieces · ${details.pieces.length}`}
            </Txt>
            {details.pieces.map((p) => (
              <Piece key={p.name} piece={p} priced={details.sale?.as === 'pieces'} maker={maker} author={post.author} postId={post.id} />
            ))}
          </View>
          <List title="How it's made" items={post.steps} numbered />
        </>
      ) : (
        <>
          <List title="Materials" items={post.materials} />
          <List title="How it's made" items={post.steps} numbered />
          <List title="Tools" items={post.tools} />
          {post.time ? (
            <View style={styles.section}>
              <Txt variant="bodyStrong" accessibilityRole="header">
                Time
              </Txt>
              <Txt>{post.time}</Txt>
            </View>
          ) : null}
        </>
      )}

      <Button
        label="Commission something like this"
        block
        onPress={() => router.push({ pathname: '/projects/request', params: { maker: post.author } })}
      />
      <View style={styles.row}>
        <Button
          label={`Message ${maker}`}
          variant="secondary"
          block
          style={styles.flex}
          onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${post.author}`, post: post.id } })}
        />
        <Button
          label={mySaves.length ? 'Saved ✓' : 'Save'}
          variant="secondary"
          block
          style={styles.flex}
          accessibilityLabel={mySaves.length ? `Saved to ${savedPlaces(mySaves)}. Change where it's saved` : 'Save to your collection or a project'}
          onPress={() => setSaving(true)}
        />
      </View>
      {mySaves.length ? (
        <Txt variant="caption" color="inkMuted" style={styles.savedTo}>
          {`Saved to ${savedPlaces(mySaves)}`}
        </Txt>
      ) : null}
      <SaveSheet postId={post.id} visible={saving} onClose={() => setSaving(false)} />
      <Comments postId={post.id} author={post.author} />
    </AppScreen>
  );
}

/** The tags under the photo: who it was made for, a collaboration, for sale. */
function tagsFor(d: PostDetails): { kind: TagKind; label: string }[] {
  const tags: { kind: TagKind; label: string }[] = [
    d.madeFor === 'client'
      ? { kind: 'commission', label: 'Commission' }
      : d.madeFor === 'family'
        ? { kind: 'project', label: 'For family' }
        : { kind: 'project', label: 'Collection' },
  ];
  if (d.with?.length) tags.push({ kind: 'forSale', label: 'Collaboration' });
  if (d.sale) tags.push({ kind: 'done', label: 'For sale' });
  return tags;
}

/** Made for, made with, time and level, as label and value rows. */
function About({ details: d, maker, level }: { details: PostDetails; maker: string; level: string }) {
  const madeFor =
    d.madeFor === 'client'
      ? `A client${d.forWho ? `: ${d.forWho}` : ''}`
      : d.madeFor === 'family'
        ? `Family${d.forWho ? `: ${d.forWho}` : ''}`
        : `${maker}'s own collection${d.forWho ? `, with ${d.forWho}` : ''}`;
  return (
    <Panel>
      <Fact label="Made for" value={madeFor} />
      {d.with?.length ? (
        <View style={styles.fact}>
          <Txt variant="caption" color="inkMuted" style={styles.factLabel}>
            Made with
          </Txt>
          <View style={styles.people}>
            {d.with.map((id) => (
              <Collaborator key={id} id={id} />
            ))}
          </View>
        </View>
      ) : null}
      <Fact label="Time" value={d.time} />
      <Fact label="Level" value={level} />
    </Panel>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Txt variant="caption" color="inkMuted" style={styles.factLabel}>
        {label}
      </Txt>
      <Txt style={styles.flex}>{value}</Txt>
    </View>
  );
}

function Collaborator({ id }: { id: PersonId }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${people[id].name}, open profile`}
      onPress={() => router.push({ pathname: '/profile/maker/[id]', params: { id } })}
      style={styles.person}>
      <Avatar person={id} size={28} />
      <Txt variant="bodyStrong">{people[id].name}</Txt>
    </Pressable>
  );
}

/** For sale as one set, or piece by piece, and where to buy it. */
function Sale({ details: d, maker, author, postId }: { details: PostDetails; maker: string; author: PersonId; postId: string }) {
  const sale = d.sale!;
  const total = d.pieces.reduce((sum, p) => sum + (p.price ?? 0), 0);
  return (
    <Panel tone="note">
      <Txt variant="bodyStrong" accessibilityRole="header">
        {sale.as === 'set' ? `For sale as a set · $${sale.price}` : 'For sale piece by piece'}
      </Txt>
      <Txt variant="caption">
        {sale.as === 'set'
          ? d.pieces.length > 1
            ? `${d.pieces.length === 2 ? 'Both pieces' : `All ${d.pieces.length} pieces`} together. ${maker} isn't selling them separately.`
            : `${maker} is selling this one.`
          : `Buy only the pieces you need. Each price is below${total ? `, or $${total} for everything` : ''}.`}
      </Txt>
      {d.listing ? (
        <Button label="See it in the Market" small block onPress={() => router.push({ pathname: '/market/listing/[id]', params: { id: d.listing! } })} />
      ) : (
        <Button label={`Ask ${maker} about buying`} small block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${author}`, post: postId } })} />
      )}
    </Panel>
  );
}

/**
 * One piece of the costume: its photo, name and price. Tap it to open how it was made (who, how
 * long, materials, tools, the steps) and, when it's sold on its own, a way to ask about buying it.
 */
function Piece({ piece: p, priced, maker, author, postId }: { piece: PostPiece; priced: boolean; maker: string; author: PersonId; postId: string }) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  const meta = [p.by ? `by ${people[p.by].name}` : null, p.time].filter(Boolean).join(' · ');
  const forSale = priced && !!p.price;
  return (
    <View style={[styles.piece, { borderColor: c.border, backgroundColor: c.surface }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${p.name}${forSale ? `, for sale, $${p.price}` : ''}`}
        accessibilityHint={open ? 'Closes how it was made' : 'Opens how it was made'}
        onPress={() => setOpen(!open)}
        style={styles.pieceTop}>
        {p.image ? (
          <Image source={p.image as never} style={[styles.pieceImage, { borderColor: c.border }]} contentFit="cover" accessibilityIgnoresInvertColors />
        ) : null}
        <View style={styles.pieceBody}>
          <Txt variant="bodyStrong">{p.name}</Txt>
          {meta ? (
            <Txt variant="caption" color="inkMuted">
              {meta}
            </Txt>
          ) : null}
          {forSale ? (
            <View style={styles.pieceSale}>
              <Tag kind="forSale" label="For sale" />
              <Txt variant="bodyStrong">{`$${p.price}`}</Txt>
            </View>
          ) : null}
        </View>
        <Txt color="inkMuted" style={[styles.chevron, open && styles.chevronOpen]}>
          ›
        </Txt>
      </Pressable>
      {open ? (
        <View style={styles.pieceMore}>
          {p.materials.length ? <PieceLine label="Materials" items={p.materials} /> : null}
          {p.tools?.length ? <PieceLine label="Tools" items={p.tools} /> : null}
          {p.how?.length ? (
            <View style={styles.section}>
              <Txt variant="bodyStrong" accessibilityRole="header">
                How it was made
              </Txt>
              {p.how.map((step, i) => (
                <Txt key={step} variant="caption">
                  {p.how!.length > 1 ? `${i + 1}. ${step}` : step}
                </Txt>
              ))}
            </View>
          ) : null}
          {forSale ? (
            <Button
              label={`Ask ${maker} about buying the ${p.name.toLowerCase()}`}
              variant="secondary"
              small
              block
              onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${author}`, post: postId, piece: p.name, price: String(p.price ?? ''), ask: 'buy' } })}
            />
          ) : null}
          {/* Making your own: ask how it was made. Not for pieces they bought. */}
          {p.how?.length && !p.how[0].startsWith('Bought') ? (
            <TextLink
              label={`Ask ${maker} how it was made ›`}
              underline={false}
              onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${author}`, post: postId, piece: p.name, ask: 'how' } })}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function PieceLine({ label, items }: { label: string; items: string[] }) {
  return (
    <Txt variant="caption">
      <Txt variant="caption" style={styles.strong}>{`${label}: `}</Txt>
      {items.join(' · ')}
    </Txt>
  );
}

function List({ title, items, numbered }: { title: string; items: string[]; numbered?: boolean }) {
  if (items.length === 0) return null;
  return (
    <View style={styles.section}>
      <Txt variant="bodyStrong" accessibilityRole="header">
        {title}
      </Txt>
      {items.map((it, i) => (
        <Txt key={it}>{numbered ? `${i + 1}. ${it}` : `• ${it}`}</Txt>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  savedTo: { textAlign: 'center', marginTop: -space[8] },
  flex: { flex: 1 },
  head: { gap: space[8], alignItems: 'flex-start' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  fact: { flexDirection: 'row', gap: space[12], alignItems: 'flex-start' },
  factLabel: { width: 72, paddingTop: 2 },
  people: { flex: 1, gap: space[8] },
  person: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  piece: { borderWidth: borderWidth.default, borderRadius: radius.medium, padding: space[12], gap: space[12] },
  pieceTop: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  pieceSale: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  pieceMore: { gap: space[12] },
  chevron: { fontSize: 24, transform: [{ rotate: '0deg' }] },
  chevronOpen: { transform: [{ rotate: '90deg' }] },
  pieceImage: { width: 72, height: 72, borderRadius: radius.small, borderWidth: borderWidth.default },
  pieceBody: { flex: 1, gap: space[4] },
  strong: { fontWeight: '600' },
  section: { gap: space[4] },
  row: { flexDirection: 'row', gap: space[12] },
});
