import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';

/** The sample piece in the add-item flow (Figma O9b–O9d), until real uploads land. */
export const SAMPLE_ITEM = {
  title: 'Wolf mask, painted and weathered',
  photo: require('../../../assets/onboarding/wolf-mask.jpg'),
};

/**
 * The photo of the piece you're adding, full width with rounded corners: 260 tall on
 * O9b, 180 on Sell it and Offer for swap. `uri` is a photo you picked; otherwise the sample.
 * With `onPress` the photo is a button to choose photos again.
 */
export function ItemPhoto({ uri, height, onPress }: { uri?: string; height: number; onPress?: () => void }) {
  const image = (
    <Image
      source={uri ? { uri } : SAMPLE_ITEM.photo}
      resizeMode="cover"
      style={styles.fill}
      accessibilityLabel={uri ? 'Photo you added' : 'A white and grey wolf mask, painted and weathered'}
    />
  );
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel="Change photos" onPress={onPress} style={[styles.frame, { height }]}>
      {image}
    </Pressable>
  ) : (
    <View style={[styles.frame, { height }]}>{image}</View>
  );
}

/** A small-caps label over a row of chips (Figma "chips · Condition", "chips · Handover"). */
export function ChipGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Txt variant="label" color="inkMuted">
        {label}
      </Txt>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[8] },
  frame: { borderRadius: radius.large, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
});
