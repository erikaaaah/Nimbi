import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Tag } from '@/components/ds/controls';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { people, photos, type Listing, type Maker } from '@/data/hallola';

import { ListingRow, Thumb } from './blocks';

/** A listing as a row: For sale, Swap or Free. Opens the listing page. */
export function ListingItem({ listing }: { listing: Listing }) {
  return (
    <ListingRow
      imageLabel={listing.label}
      tag={listing.kind}
      title={listing.title}
      meta={listing.meta}
      fact={listing.fact}
      price={listing.price ? `$${listing.price}` : undefined}
      href={{ pathname: '/market/listing/[id]', params: { id: listing.id } }}
    />
  );
}

/** A maker taking commissions (M1c, M1p): who, what they make, rating, slots, price range. */
export function MakerCard({ maker }: { maker: Maker }) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  const p = people[maker.id];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${p.name}. ${maker.tagline}. ${maker.stats}. ${maker.range}`}
      onPress={() => router.push({ pathname: '/market/maker/[id]', params: { id: maker.id } })}
      {...handlers}
      style={[
        styles.card,
        { backgroundColor: state === 'pressed' ? c.subtle : c.background, borderColor: state === 'hover' ? c.inkMuted : c.border },
      ]}>
      <View style={styles.row}>
        <Thumb image={maker.id === 'rosa' ? photos.fairyWings : undefined} label={maker.tags[0]} size={72} />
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
  card: { padding: space[12], borderRadius: radius.large, borderWidth: borderWidth.default, gap: space[8] },
  row: { flexDirection: 'row', gap: space[12] },
  text: { flex: 1, gap: 2 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
});
