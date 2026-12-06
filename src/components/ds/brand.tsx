import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';

import { wordmarkArt, workroomPatternArt } from './brand-artwork';
import { radius, space } from '@/constants/tokens';

import { useTheme } from './theme';

/** The drawn Hallola wordmark, in Hallola Orange. */
export function Wordmark({ width = 112 }: { width?: number }) {
  const { c } = useTheme();
  const height = (wordmarkArt.height / wordmarkArt.width) * width;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${wordmarkArt.width} ${wordmarkArt.height}`}
      accessibilityRole="image"
      accessibilityLabel="Hallola">
      <Path d={wordmarkArt.d} fill={c.accent} fillRule="evenodd" />
    </Svg>
  );
}

/**
 * The workroom pattern: faint stitches and chalk marks behind onboarding questions.
 * Drawn in ink-muted at 28%, so it stays quiet in light and dark. Purely decorative.
 */
export function WorkroomPattern() {
  const { c } = useTheme();
  const art = workroomPatternArt;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox={`0 0 ${art.width} ${art.height}`} preserveAspectRatio="xMidYMin slice">
        {art.paths.map((p, i) => (
          <Path
            key={i}
            d={p.d}
            fill="none"
            stroke={c.inkMuted}
            strokeOpacity={art.opacity}
            strokeWidth={p.strokeWidth}
            strokeLinecap={p.linecap}
            strokeDasharray={p.dash}
          />
        ))}
      </Svg>
    </View>
  );
}

/** Grid size of the graph paper, from the Figma "fabric" behind the Week 8 onboarding questions. */
const GRID = 31;

/**
 * Graph paper: a cutting-mat grid behind onboarding questions (Figma O3–O5c).
 * Faint Ink Muted lines, so it reads in light and dark. Purely decorative.
 *
 * Rule: text never sits directly on the grid. Headings go in the Linen band, choices in
 * cards, and anything else (a field label, a Skip link, a note) goes in a <SolidBlock>.
 */
export function GraphPaper() {
  const { c } = useTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="graph-paper" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
            <Path d={`M ${GRID} 0 L 0 0 0 ${GRID}`} fill="none" stroke={c.inkMuted} strokeOpacity={0.22} strokeWidth={1} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#graph-paper)" />
      </Svg>
    </View>
  );
}

/**
 * A solid block of paper for text that would otherwise sit on the graph paper grid.
 * The grid is too busy to read text over. Use it for labels, links and notes on grid screens.
 */
export function SolidBlock({ children, center, style }: { children: ReactNode; center?: boolean; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <View
      style={[
        { backgroundColor: c.background, borderRadius: radius.medium, paddingHorizontal: space[12], paddingVertical: space[8] },
        center && { alignSelf: 'center' },
        style,
      ]}>
      {children}
    </View>
  );
}
