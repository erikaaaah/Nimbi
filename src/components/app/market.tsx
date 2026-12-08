import { Image as PhotoImage } from 'expo-image';
import { router, type Href } from 'expo-router';
import { Image, type ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';

import { Tag, type TagKind } from '@/components/ds/controls';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { people, photos, type Listing, type Maker } from '@/data/hallola';

import { Avatar, ListingRow, Thumb } from './blocks';

/**
 * A listing in the Market list: For sale, Swap or Free. Opens the listing page. Most are a
 * row with a small photo; a `feature` listing is a big photo card (Figma M1).
 */
export function ListingItem({ listing }: { listing: Listing }) {
  const href: Href = { pathname: '/market/listing/[id]', params: { id: listing.id } };
  const price = listing.price ? `$${listing.price}` : undefined;
  if (listing.feature && listing.image) {
    return (
      <FeatureCard
        image={listing.image}
        imageLabel={listing.title}
        tag={listing.kind}
        title={listing.title}
        lines={[listing.meta, listing.fact].filter((l): l is string => !!l)}
        price={price}
        href={href}
        photoHeight={420}
      />
    );
  }
  return (
    <ListingRow
      image={listing.image}
      imageLabel={listing.label}
      tag={listing.kind}
      title={listing.title}
      meta={listing.meta}
      fact={listing.fact}
      price={price}
      href={href}
    />
  );
}

/**
 * A big card in the Market list (Figma M1 "listing · Rosa Diaz · commissions"): the photo
 * across the top, a tag, the name, a line about it, and the price.
 */
export function FeatureCard({
  image,
  imageLabel,
  tag,
  tagKind = 'forSale',
  title,
  lines,
  price,
  href,
  photoHeight = 208,
}: {
  image: ImageSourcePropType;
  imageLabel: string;
  tag: string;
  tagKind?: TagKind;
  title: string;
  lines: string[];
  price?: string;
  href: Href;
  photoHeight?: number;
}) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[tag, title, ...lines, price].filter(Boolean).join('. ')}
      onPress={() => router.push(href)}
      {...handlers}
      style={[
        styles.feature,
        { backgroundColor: state === 'pressed' ? c.subtle : c.surface, borderColor: state === 'hover' ? c.inkMuted : c.border },
      ]}>
      <PhotoImage source={image as never} contentFit="cover" contentPosition="top" style={[styles.featurePhoto, { height: photoHeight }]} accessibilityLabel={imageLabel} />
      <View style={styles.featureText}>
        <Tag kind={tagKind} label={tag} />
        <Txt variant="headingSmall">{title}</Txt>
        <Txt variant="caption" color="inkMuted">
          {lines.join(' · ')}
        </Txt>
        {price ? <Txt variant="headingSmall">{price}</Txt> : null}
      </View>
    </Pressable>
  );
}

/**
 * A maker taking commissions (M1c, M1p): who, what they make, rating, slots, price range.
 * Tapping opens their profile, unless `onPress` says otherwise (choosing a maker for a request).
 */
/**
 * A maker in a list. `lead` picks the picture on the left: a piece of their work (Market browsing),
 * or who they are, their profile photo or studio logo (Choose a maker).
 */
export function MakerCard({ maker, onPress, lead = 'work' }: { maker: Maker; onPress?: () => void; lead?: 'work' | 'face' }) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  const p = people[maker.id];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${p.name}. ${maker.tagline}. ${maker.stats}. ${maker.range}`}
      onPress={onPress ?? (() => router.push({ pathname: '/market/maker/[id]', params: { id: maker.id } }))}
      {...handlers}
      style={[
        styles.card,
        { backgroundColor: state === 'pressed' ? c.subtle : c.background, borderColor: state === 'hover' ? c.inkMuted : c.border },
      ]}>
      <View style={styles.row}>
        {lead === 'face' ? (
          <Avatar person={maker.id} size={72} />
        ) : (
          <Thumb image={maker.id === 'rosa' ? photos.petalWings : undefined} label={maker.tags[0]} size={72} />
        )}
        <View style={styles.text}>
          <Txt variant="bodyStrong">{p.name}</Txt>
          <Txt variant="caption" color="inkMuted">
            {maker.tagline}
          </Txt>
          <Txt variant="caption" color="inkMuted">
            {maker.stats}
          </Txt>
        </View>
      </View>
      <View style={styles.tags}>
        {maker.tags.map((t, i) => (
          <Tag key={`${t}${i}`} kind="forSale" label={t} />
        ))}
      </View>
      <Txt variant="bodyStrong">{maker.range}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  feature: { padding: space[16], borderRadius: radius.large, borderWidth: borderWidth.default, gap: space[12] },
  featurePhoto: { width: '100%', borderRadius: radius.medium },
  featureText: { gap: space[8], alignItems: 'flex-start' },
  card: { padding: space[12], borderRadius: radius.large, borderWidth: borderWidth.default, gap: space[8] },
  row: { flexDirection: 'row', gap: space[12] },
  text: { flex: 1, gap: 2 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
});
