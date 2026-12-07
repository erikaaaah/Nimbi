import { Image as PhotoImage } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, Panel, Receipt, Thumb } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { listingById, people } from '@/data/hallola';

/** M2 · For sale and M3 · Swap: one listing, its facts, who's selling, and what you can do. */
export default function ListingScreen() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const l = listingById(id);
  const seller = people[l.seller].name.split(' ')[0];
  const message = () => router.push({ pathname: '/inbox/[id]', params: { id: `new-${l.seller}` } });

  return (
    <AppScreen title="Listing" tab="discover">
      {/* Figma M2 and M3: the photo, 280 tall for sale and 260 for a swap. */}
      {l.image ? (
        <PhotoImage
          source={l.image as never}
          contentFit="cover"
          contentPosition="top"
          style={[styles.photo, { height: l.kind === 'For sale' ? 280 : 260 }]}
          accessibilityLabel={l.title}
        />
      ) : (
        <Thumb label={l.label} height={260} />
      )}
      {l.credit ? (
        <Txt variant="caption" color="inkMuted">
          {l.credit}
        </Txt>
      ) : null}
      <View style={styles.head}>
        <Tag kind="forSale" label={l.kind} />
        <Txt variant="heading" accessibilityRole="header">
          {l.title}
        </Txt>
        {l.price ? <Txt variant="headingSmall">{`$${l.price}`}</Txt> : null}
      </View>

      {l.wants ? (
        <Panel tone="outline">
          <Txt variant="bodyStrong">{`${seller} would like`}</Txt>
          <View style={styles.wants} accessibilityRole="list">
            {l.wants.map((w) => (
              <View key={w} style={[styles.want, { borderColor: c.border, backgroundColor: c.surface }]}>
                <Txt variant="caption">{w}</Txt>
              </View>
            ))}
          </View>
        </Panel>
      ) : null}

      {l.facts ? <Receipt rows={l.facts.map((f) => ({ label: f.label, value: f.value }))} /> : null}
      {l.about ? <Txt color="inkMuted">{l.about}</Txt> : null}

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
  photo: { width: '100%', borderRadius: radius.large },
  head: { gap: space[12], alignItems: 'flex-start' },
  wants: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8], marginTop: space[8] },
  // The things they'd take, as quiet pills (not buttons).
  want: { borderRadius: radius.pill, borderWidth: borderWidth.default, paddingHorizontal: space[12], paddingVertical: space[8] },
  row: { flexDirection: 'row', gap: space[12] },
});
