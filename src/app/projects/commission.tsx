import { lib } from '@/data/library';
import { router } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, Panel, Receipt, TextLink } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { photos } from '@/data/hallola';

/**
 * C5 · Commission in progress: where it's at and what's still owed in one card, then the
 * maker's latest update with a photo.
 */
export default function CommissionScreen() {
  return (
    <AppScreen title="Your commission" tab="projects">
      <Txt variant="heading" accessibilityRole="header">
        Fairy wings
      </Txt>
      <Txt color="inkMuted">With Rosa Diaz · ready Wed, Oct 29</Txt>

      <Panel style={styles.card}>
        <Txt variant="label" color="inkMuted" style={styles.label}>
          Progress
        </Txt>
        <Receipt
          boxed={false}
          rows={[
            { label: 'Deposit paid · $20', value: '✓' },
            { label: 'Materials bought', value: '✓' },
            { label: 'Try-on photo', value: 'Mon, Oct 27' },
            { label: 'Shipped', value: 'Wed, Oct 29' },
            { label: 'Balance $28', value: 'On delivery' },
          ]}
        />
      </Panel>

      <Panel style={styles.card}>
        <Byline person="rosa" detail="Progress update · 2 hours ago" />
        {/* The box keeps the ratio; an Image with aspectRatio alone grows too tall on web. */}
        <View style={styles.photoBox}>
          <Image
            source={lib.sewingTable.image}
            resizeMode="cover"
            style={styles.fill}
            accessibilityLabel="Rosa's sewing machine and worktable, mid-project"
          />
        </View>
        <Txt>Both wings are cut and the edges are stitched. The straps go on tomorrow.</Txt>
      </Panel>

      <Button label="Message Rosa" variant="secondary" block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'rosa' } })} />
      <TextLink center label="Leave a review when it arrives" href="/projects/delivered" />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { gap: space[12] },
  label: { marginBottom: -space[4] },
  // Figma: 316 × 421.
  photoBox: { width: '100%', aspectRatio: 316 / 421, borderRadius: radius.medium, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
});
