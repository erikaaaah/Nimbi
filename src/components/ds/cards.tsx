import { Image, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { borderWidth, font, radius, space } from '@/constants/tokens';

import { Tag } from './controls';
import { FocusRing, Txt, useInteraction, useTheme, type InteractionState } from './theme';

type CardBase = {
  title: string;
  image?: ImageSourcePropType;
  onPress?: () => void;
  previewState?: InteractionState;
};

/** Commission card (listings). The whole card is the tap target. Radius large, 16 padding, 12 gap. */
export function CommissionCard({
  title,
  meta,
  price,
  image,
  onPress,
  previewState,
}: CardBase & { meta: string; price: string }) {
  const { c } = useTheme();
  const { state, handlers, focused } = useInteraction(previewState);
  const fill = state === 'pressed' ? c.background : c.surface;
  const border = state === 'pressed' ? c.ink : state === 'hover' ? c.inkMuted : c.border;
  return (
    <FocusRing on={focused} radius={radius.large}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${meta}. ${price}`}
        onPress={onPress}
        {...handlers}
        style={[styles.card, { backgroundColor: fill, borderColor: border, borderWidth: borderWidth.default }]}>
        <View style={[styles.art, { backgroundColor: c.subtle }]}>
          {image ? <Image source={image} style={styles.fill} /> : null}
        </View>
        <Tag kind="commission" label="Commission" />
        <View style={styles.text}>
          <Txt variant="headingSmall">{title}</Txt>
          <Txt variant="caption" color="inkMuted">
            {meta}
          </Txt>
        </View>
        <Txt variant="headingSmall" style={styles.price}>
          {price}
        </Txt>
      </Pressable>
    </FocusRing>
  );
}

/** Project card: a costume made together. Violet. */
export function ProjectCard({
  title,
  credits,
  progress,
  image,
  onPress,
  previewState,
}: CardBase & { credits: string; progress: string }) {
  const { c } = useTheme();
  const { state, handlers, focused } = useInteraction(previewState);
  const fill = state === 'pressed' ? c.background : c.surface;
  const border = state === 'pressed' || state === 'hover' ? c.selectedInk : c.selected;
  return (
    <FocusRing on={focused} radius={radius.large}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${credits}. ${progress}`}
        onPress={onPress}
        {...handlers}
        style={[
          styles.card,
          { backgroundColor: fill, borderColor: border, borderWidth: borderWidth.strong, padding: space[16] - 1 },
        ]}>
        <View style={[styles.art, { backgroundColor: c.selectedTint }]}>
          {image ? <Image source={image} style={styles.fill} /> : null}
        </View>
        <Tag kind="project" label="Character" />
        <View style={styles.text}>
          <Txt variant="headingSmall">{title}</Txt>
          <Txt variant="caption" color="selectedInk">
            {credits}
          </Txt>
          <Txt variant="caption" color="inkMuted">
            {progress}
          </Txt>
        </View>
      </Pressable>
    </FocusRing>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.large, padding: space[16], gap: space[12] },
  art: { height: 160, borderRadius: radius.medium, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  text: { gap: 2 },
  price: { fontFamily: font.textBold },
});
