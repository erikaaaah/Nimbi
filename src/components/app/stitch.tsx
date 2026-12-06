import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { useTheme } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/**
 * A row of stitches between sections (the Carnival seam). Drawn as an SVG line: dashed
 * borders on one side only don't render reliably on iPhone.
 */
export function StitchDivider() {
  const { c } = useTheme();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no" style={{ marginHorizontal: space[8] }}>
      <Svg width="100%" height={2}>
        <Line x1="0" y1="1" x2="100%" y2="1" stroke={c.border} strokeWidth={1.5} strokeDasharray="6 5" strokeLinecap="round" />
      </Svg>
    </View>
  );
}
