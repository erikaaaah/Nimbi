import type { ReactNode } from 'react';
import { ImageBackground, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { radius } from '@/constants/tokens';

import { figureArt, type FigureName } from './artwork';
import { useTheme } from './theme';

export const FIGURES: { name: FigureName; label: string; group: string }[] = [
  { name: 'child', label: 'Child', group: 'age group' },
  { name: 'baby', label: 'Baby', group: 'age group' },
  { name: 'petite', label: 'Petite', group: 'body shape' },
  { name: 'slim', label: 'Slim', group: 'body shape' },
  { name: 'athletic', label: 'Athletic', group: 'body shape' },
  { name: 'hourglass', label: 'Hourglass', group: 'body shape' },
  { name: 'pear', label: 'Pear', group: 'body shape' },
  { name: 'apple', label: 'Apple', group: 'body shape' },
  { name: 'plus-size', label: 'Plus-size', group: 'body shape' },
  { name: 'tall-and-broad', label: 'Tall and broad', group: 'body shape' },
  { name: 'dog', label: 'Dog', group: 'pet' },
  { name: 'cat', label: 'Cat', group: 'pet' },
  { name: 'rabbit', label: 'Rabbit', group: 'pet' },
];

/**
 * A fit model figure for fitting and measuring: age, body shape or pet. Outline in ink,
 * wash in ink-muted at 25%, so it follows light and dark. Never a photo of the person.
 */
export function FitModel({ figure, height = 120, label }: { figure: FigureName; height?: number; label?: string }) {
  const { c } = useTheme();
  const art = figureArt[figure];
  const width = (art.width / art.height) * height;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${art.width} ${art.height}`}
      accessibilityRole="image"
      accessibilityLabel={label ?? figure}>
      <Path d={art.wash} fill={c.inkMuted} opacity={0.25} />
      {art.outline.map((p, i) => (
        <Path key={i} d={p.d} fill={c.ink} fillRule={'evenOdd' in p ? 'evenodd' : 'nonzero'} />
      ))}
    </Svg>
  );
}

const TEXTURES = {
  /** Everyday. */
  linen: { source: require('../../../assets/textures/linen.jpg'), tint: 0.9 },
  /** Celebrations, always under a stitched Paper card. */
  burlap: { source: require('../../../assets/textures/burlap.jpg'), tint: 0.35 },
  /** Print and packaging. */
  kraft: { source: require('../../../assets/textures/kraft.jpg'), tint: 0.2 },
} as const;

export type TextureName = keyof typeof TEXTURES;

/**
 * A photo texture (royalty-free) for special surfaces. The tint is the background color,
 * so each one adapts to light and dark.
 */
export function Texture({
  name,
  style,
  flat,
  children,
}: {
  name: TextureName;
  style?: StyleProp<ViewStyle>;
  /** Square corners, for a full-screen background. */
  flat?: boolean;
  children?: ReactNode;
}) {
  const { c } = useTheme();
  const t = TEXTURES[name];
  return (
    <ImageBackground
      source={t.source}
      resizeMode="cover"
      style={[flat ? styles.clip : styles.texture, style]}
      imageStyle={[styles.imageFill, !flat && styles.image]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: c.background, opacity: t.tint }]} />
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  texture: { borderRadius: radius.large, overflow: 'hidden' },
  clip: { overflow: 'hidden' },
  // Without this the web build keeps the photo at its own pixel size instead of covering the surface.
  imageFill: { width: '100%', height: '100%' },
  image: { borderRadius: radius.large },
});
