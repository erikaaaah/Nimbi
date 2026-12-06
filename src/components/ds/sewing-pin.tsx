import { type StyleProp, type ViewStyle, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from './theme';

/**
 * The Hallola sewing pin (Figma: Notion/Sewing pin, drawn by Erika). It pins a tile, card
 * or photo to the board: the gap in the shaft is where the pin goes under the cloth.
 * Outline = ink, head = accent, shaft = ink-muted, so it follows Light and Dark.
 * Place it the way a pin goes into fabric: across an edge, nearly level, with the head off the
 * tile and the shaft running in (see the profile's first work swatch). Use sparingly: one per
 * screen or group, on the item that should draw the eye. Never over text.
 */
export function SewingPin({ size = 72, angle = -3, style }: { size?: number; angle?: number; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  const height = (size * 137) / 808;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[{ width: size, height: height * 2, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg width={size} height={height} viewBox="0 0 808 137" style={{ transform: [{ rotate: `${angle}deg` }] }}>
        <Path d="M505.411 100.89C506.591 87.58 507.551 80.12 503.221 66.38L673.431 53.55C681.071 22.14 708.181 0.120033 739.901 3.2526e-05C781.251 -0.159967 812.651 36.57 807.331 76.81C801.961 117.49 762.211 144.73 721.991 133.68C701.081 127.93 684.351 112.48 676.141 92.27L534.581 100.35L505.401 100.89H505.411Z" fill={c.ink} />
        <Path d="M739.901 123.56C770.558 123.56 795.411 98.7074 795.411 68.05C795.411 37.3927 770.558 12.54 739.901 12.54C709.243 12.54 684.391 37.3927 684.391 68.05C684.391 98.7074 709.243 123.56 739.901 123.56Z" fill={c.ink} />
        <Path d="M672.129 66.4446L512.475 75.1191L513.199 88.4495L672.853 79.775L672.129 66.4446Z" fill={c.ink} />
        <Path d="M781.879 104.37C761.819 127.55 726.759 130.09 703.579 110.03C680.399 89.9701 677.859 54.9101 697.919 31.7301C717.979 8.55013 753.039 6.01013 776.219 26.0701C799.399 46.1301 801.939 81.1901 781.879 104.37ZM772.119 55.6601C775.849 51.3501 775.379 44.8201 771.069 41.0901C766.759 37.3601 760.229 37.8301 756.499 42.1401C752.769 46.4501 753.239 52.9801 757.549 56.7101C761.859 60.4401 768.389 59.9701 772.119 55.6601Z" fill={c.accent} />
        <Path d="M672.13 66.4448L512.965 75.0928L513.689 88.4231L672.854 79.7752L672.13 66.4448Z" fill={c.inkMuted} />
        <Path d="M764.31 59.2298C770.016 59.2298 774.641 54.6049 774.641 48.8998C774.641 43.1947 770.016 38.5698 764.31 38.5698C758.605 38.5698 753.98 43.1947 753.98 48.8998C753.98 54.6049 758.605 59.2298 764.31 59.2298Z" fill="#F4F4F7" />
        <Path d="M37.55 123.94L0.75 118.98L0 108.64C24.94 100.38 50.02 94.4101 75.81 88.5801L112.53 85.3801L292.87 77.6001C289.03 90.1601 290.08 98.5301 294.61 110.73L137.92 123.4L82.04 126.51C67.07 127.34 52.74 125.98 37.55 123.93V123.94ZM76.16 113.82L132.72 110.56L284.77 102.45V89.1101L183.95 94.4601L80.16 100.21L39.24 110.86C51.91 112.22 63.71 114.53 76.15 113.81L76.16 113.82Z" fill={c.ink} />
        <Path d="M284.78 89.1101L183.96 94.4601L80.17 100.21L39.25 110.86C51.92 112.22 63.72 114.53 76.16 113.81L132.72 110.55L284.77 102.44V89.1001L284.78 89.1101Z" fill={c.inkMuted} />
      </Svg>
    </View>
  );
}
