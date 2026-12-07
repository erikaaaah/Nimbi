import { useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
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

type TextureLook = { source: ImageSourcePropType; tint: number };
const tex = (file: ImageSourcePropType, tint: number): TextureLook => ({ source: file, tint });

/**
 * Photo textures (royalty-free, Unsplash), named after the Figma components (Texture/…).
 * Each has a Light and a Dark look: the tint is the background color laid over the photo,
 * so a higher tint means a quieter texture. One texture per screen, never behind photos.
 */
const TEXTURES = {
  /**
   * Everyday: profile card, sign-up, log-in, verify, onboarding. Oatmeal linen in both modes: a
   * light wash in Light, a dark Night wash in Dark. Flat weave, so it never looks like it recedes.
   */
  linen: { light: tex(require('../../../assets/textures/linen-oat.jpg'), 0.6), dark: tex(require('../../../assets/textures/linen-oat.jpg'), 0.85) },
  /** The original barely-there linen, for surfaces that should stay almost plain. */
  linenPale: { light: tex(require('../../../assets/textures/linen.jpg'), 0.9), dark: tex(require('../../../assets/textures/linen.jpg'), 0.9) },
  /** Maker moments: maker profile and studio headers, the commission invitation. */
  twill: { light: tex(require('../../../assets/textures/twill.jpg'), 0.55), dark: tex(require('../../../assets/textures/twill.jpg'), 0.75) },
  /** Celebrations (posted, listed, order placed, request sent), always under a stitched Paper card. */
  satin: { light: tex(require('../../../assets/textures/satin.jpg'), 0.55), dark: tex(require('../../../assets/textures/satin.jpg'), 0.72) },
  /** Black woven nylon: Dark's stand-in for linen. Use `linen` and it switches on its own. */
  nightWeave: { light: tex(require('../../../assets/textures/night-weave.jpg'), 0.35), dark: tex(require('../../../assets/textures/night-weave.jpg'), 0.35) },
  /** Print, packaging and ads. Too busy behind text: content goes on a stitched Paper card. */
  burlap: { light: tex(require('../../../assets/textures/burlap.jpg'), 0.8), dark: tex(require('../../../assets/textures/burlap.jpg'), 0.8) },
  /**
   * Watercolor (cold-press) paper (photo: Olga Thelavart, Unsplash). Paper tiles laid on the grid,
   * like the choice strips on What are you sharing? Very subtle: a strong Surface wash on top.
   */
  paper: { light: tex(require('../../../assets/textures/paper.jpg'), 0.65), dark: tex(require('../../../assets/textures/paper.jpg'), 0.9) },
  /** Print and packaging. */
  kraft: { light: tex(require('../../../assets/textures/kraft.jpg'), 0.2), dark: tex(require('../../../assets/textures/kraft.jpg'), 0.2) },
} as const;

export type TextureName = keyof typeof TEXTURES;

/** A texture's photo and tint for Light or Dark, for drawing it inside an SVG (the seam). */
export const textureLook = (name: TextureName, scheme: 'light' | 'dark') => TEXTURES[name][scheme];

/**
 * A photo texture (royalty-free) for special surfaces. The tint is the background color,
 * so each one adapts to light and dark.
 */
export function Texture({
  name,
  style,
  flat,
  tint,
  seam,
  children,
}: {
  name: TextureName;
  style?: StyleProp<ViewStyle>;
  /** Square corners, for a full-screen background. */
  flat?: boolean;
  /** How much of the background color covers the photo (0 to 1). Defaults to the texture's own. */
  tint?: number;
  /** A dashed Violet seam just inside the edge, like a stitched card. */
  seam?: boolean;
  children?: ReactNode;
}) {
  const { c, scheme } = useTheme();
  const t = TEXTURES[name][scheme];
  // The photo is sized to the box in pixels once it's measured. Percentage sizes on an
  // absolutely positioned image left it smaller than the box on iPhone.
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  return (
    <View
      style={[flat ? styles.clip : styles.texture, style]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (!size || size.width !== width || size.height !== height) setSize({ width, height });
      }}>
      <Image
        source={t.source}
        resizeMode="cover"
        style={[styles.photo, size ?? styles.imageFill]}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: c.background, opacity: tint ?? t.tint }]} />
      {seam ? <View pointerEvents="none" style={[styles.seam, { borderColor: c.selected }]} /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  texture: { borderRadius: radius.large, overflow: 'hidden' },
  clip: { overflow: 'hidden' },
  // Without this the web build keeps the photo at its own pixel size instead of covering the surface.
  imageFill: { width: '100%', height: '100%' },
  photo: { position: 'absolute', top: 0, left: 0 },
  seam: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderRadius: radius.large - 4, borderWidth: 1.5, borderStyle: 'dashed', opacity: 0.8 },
});
