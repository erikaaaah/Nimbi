import Svg, { Circle, G, Line, Path } from 'react-native-svg';

import { tabIconArt, type TabIconName } from './artwork';

/** One of the five tab bar icons, drawn from the Figma artwork in any color. */
export function TabIcon({ name, color, size = 24 }: { name: TabIconName; color: string; size?: number }) {
  const art = tabIconArt[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G transform={`translate(${-art.dx} ${-art.dy})`}>
        {art.paths.map((p, i) =>
          'stroke' in p ? (
            <Path
              key={i}
              d={p.d}
              fill="none"
              stroke={color}
              strokeWidth={p.strokeWidth}
              strokeLinecap={'linecap' in p ? p.linecap : undefined}
              strokeLinejoin={'linejoin' in p ? p.linejoin : undefined}
            />
          ) : (
            <Path key={i} d={p.d} fill={color} />
          ),
        )}
      </G>
    </Svg>
  );
}

export function ChevronLeft({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChevronRight({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/**
 * The sewn button: Hallola's selection mark. An orange button with four holes and a
 * cream cross-stitch. Never a check mark.
 */
export function SewnButton({
  size = 40,
  fill,
  edge,
  stitch,
}: {
  size?: number;
  fill: string;
  edge: string;
  stitch: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Circle cx={20} cy={20} r={20} fill={fill} />
      <Circle cx={20} cy={20} r={15} fill="none" stroke={edge} strokeWidth={1.5} opacity={0.55} />
      {[
        [15.5, 15.5],
        [24.5, 15.5],
        [15.5, 24.5],
        [24.5, 24.5],
      ].map(([x, y]) => (
        <Circle key={`${x}-${y}`} cx={x} cy={y} r={2} fill={edge} />
      ))}
      <Line x1={15.5} y1={15.5} x2={24.5} y2={24.5} stroke={edge} strokeWidth={4} strokeLinecap="round" />
      <Line x1={24.5} y1={15.5} x2={15.5} y2={24.5} stroke={edge} strokeWidth={4} strokeLinecap="round" />
      <Line x1={15.5} y1={15.5} x2={24.5} y2={24.5} stroke={stitch} strokeWidth={2} strokeLinecap="round" />
      <Line x1={24.5} y1={15.5} x2={15.5} y2={24.5} stroke={stitch} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}
