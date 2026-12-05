import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, FieldLabel, Receipt, Thumb } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { listingById, people } from '@/data/hallola';

/** M2 · For sale and M3 · Swap: one listing, its facts, who's selling, and what you can do. */
export default function ListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const l = listingById(id);
  const seller = people[l.seller].name.split(' ')[0];
  const message = () => router.push({ pathname: '/inbox/[id]', params: { id: `new-${l.seller}` } });

  return (
    <AppScreen title="Listing" tab="discover">
      <Thumb label={l.label} height={260} />
      <View style={styles.head}>
        <Tag kind="forSale" label={l.kind} />
        <Txt variant="headingSmall" accessibilityRole="header">
          {l.title}
        </Txt>
        {l.price ? <Txt variant="heading">{`$${l.price}`}</Txt> : null}
      </View>

      {l.wants ? (
        <View style={styles.section}>
          <FieldLabel>{`${seller} would like`}</FieldLabel>
          <View style={styles.wants}>
            {l.wants.map((w) => (
              <Tag key={w} kind="forSale" label={w} />
            ))}
          </View>
        </View>
      ) : null}

      {l.facts ? <Receipt rows={l.facts.map((f) => ({ label: f.label, value: f.value }))} /> : null}
      {l.about ? <Txt>{l.about}</Txt> : null}

      <Byline person={l.seller} detail={l.sellerDetail ?? people[l.seller].about} onPress={() => router.push({ pathname: '/profile/maker/[id]', params: { id: l.seller } })} />

      {l.kind === 'For sale' ? (
        <>
          <Button label={`Buy now · $${l.price}`} block onPress={() => router.push({ pathname: '/market/checkout', params: { id: l.id } })} />
          <View style={styles.row}>
            <Button label="Make an offer" variant="secondary" block style={styles.flex} small onPress={() => router.push({ pathname: '/market/offer', params: { id: l.id } })} />
            <Button label="Message" variant="secondary" block style={styles.flex} small onPress={message} />
          </View>
          {l.swapNote ? (
            <Txt variant="caption" color="inkMuted">
              {l.swapNote}
            </Txt>
          ) : null}
        </>
      ) : (
        <>
          <Button
            label={l.kind === 'Free' ? `Ask ${seller} for it` : 'Propose a swap'}
            block
            onPress={l.kind === 'Free' ? message : () => router.push({ pathname: '/market/swap/propose', params: { id: l.id } })}
          />
          <Button label={`Message ${seller}`} variant="secondary" block onPress={message} />
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { gap: space[8], alignItems: 'flex-start' },
  section: { gap: space[8] },
  wants: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8], marginTop: space[8] },
  row: { flexDirection: 'row', gap: space[12] },
});
