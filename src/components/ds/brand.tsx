import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { wordmarkArt, workroomPatternArt } from './brand-artwork';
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
