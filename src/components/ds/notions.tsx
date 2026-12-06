import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { palette } from '@/constants/tokens';

import { useTheme } from './theme';

/**
 * Sewing notions, the small drawings that stand in for a task (Figma "Notion/…"). Redrawn
 * from the Figma SVG exports; the Orange, Sunbeam and Paper fills are the brand's own, so
 * they stay the same in light and dark, and the metal parts use Ink.
 */
export type NotionName = 'needle' | 'scissors' | 'spool';

export function Notion({ name, size = 34 }: { name: NotionName; size?: number }) {
  const { c } = useTheme();
  const art = {
    // A needle with orange thread looping off it (Notion/Needle and thread).
    needle: (
      <G>
        {/* One solid thread (not dashed), as in Figma. */}
        <Path
          d="M14 52C11.5 47 11 40 14 35.5C17 31 22 29 27 31C31 33.5 34 39 38 43C42 46.5 48 46.5 52 40"
          stroke={palette.orange}
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="none"
        />
        <Path d="M50 8L20 50" stroke={c.inkMuted} strokeWidth={3.5} strokeLinecap="round" />
        <Path
          d="M45.4 14.7c.9.6 2.8-.5 4.2-2.5 1.4-2.1 1.9-4.2 1-4.8-.9-.6-2.8.5-4.2 2.5-1.5 2.1-1.9 4.2-1 4.8z"
          fill={palette.paper}
          stroke={c.inkMuted}
          strokeWidth={1.5}
        />
        <Path d="M48 11c6 9 4 21 4 29" stroke={palette.orange} strokeWidth={2.5} strokeLinecap="round" fill="none" />
      </G>
    ),
    // Orange-handled scissors, open (Notion/Scissors).
    scissors: (
      <G>
        <Path d="M30 34L56 10M34 30l22 24" stroke={c.ink} strokeWidth={4} strokeLinecap="round" />
        <Circle cx={32} cy={32} r={2.5} fill={palette.sunbeam} />
        <Circle cx={18} cy={20} r={9} stroke={palette.orange} strokeWidth={5} fill="none" />
        <Circle cx={18} cy={44} r={9} stroke={palette.orange} strokeWidth={5} fill="none" />
        <Path d="M25 25l5 5M25 39l5-5" stroke={palette.orange} strokeWidth={5} strokeLinecap="round" />
      </G>
    ),
    // A spool of orange thread with Sunbeam ends (Notion/Spool).
    spool: (
      <G>
        <Rect x={14} y={8} width={36} height={8} rx={3} fill={palette.sunbeam} stroke={palette.graphite} strokeWidth={2} />
        <Rect x={14} y={48} width={36} height={8} rx={3} fill={palette.sunbeam} stroke={palette.graphite} strokeWidth={2} />
        <Rect x={18} y={16} width={28} height={32} fill={palette.orange} />
        <Path d="M18 21h28M18 26h28M18 31h28M18 36h28M18 41h28" stroke={palette.orangePressed} strokeWidth={1.5} />
        <Path d="M46 30c8 0 10 10 6 18s4 10 8 8" stroke={palette.orange} strokeWidth={2.5} strokeLinecap="round" fill="none" />
      </G>
    ),
  }[name];
  // Decoration only: hidden from screen readers on the wrapper (the SVG itself can't take these props on web).
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox="0 0 64 64">
        {art}
      </Svg>
    </View>
  );
}
