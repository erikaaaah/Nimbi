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

/* Top bar icons (Figma: Icon/Search, Icon/Bell, Icon/Inbox, from the Step 5 audit). */

/** Two arrows chasing round: switch between the front and back camera. */
export function FlipCameraIcon({ color, size = 28 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path d="M6 12a8 8 0 0 1 14.5-4.5" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M21 4v4h-4" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M22 16a8 8 0 0 1-14.5 4.5" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M7 24v-4h4" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function SearchIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <Circle cx={9.5} cy={9.5} r={6} fill="none" stroke={color} strokeWidth={1.6} />
      <Path d="M14 14 19 19" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Account and settings: a simple gear in the same 1.6 line as Search and Alerts. */
export function GearIcon({ color, size = 22 }: { color: string; size?: number }) {
  const teeth = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <G stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none">
        {teeth.map((a) => (
          <Line key={a} x1={11} y1={2.6} x2={11} y2={4.6} transform={`rotate(${a} 11 11)`} />
        ))}
        <Circle cx={11} cy={11} r={6} />
        <Circle cx={11} cy={11} r={2.4} />
      </G>
    </Svg>
  );
}

export function BellIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <Path
        d="M6 15v-5a5 5 0 0 1 10 0v5l1.5 2h-13L6 15Z"
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Path d="M9 19a2 2 0 0 0 4 0" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx={16.5} cy={5.5} r={3} fill="none" stroke={color} strokeWidth={1} />
    </Svg>
  );
}

export function EnvelopeIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M5.5 6h13A2.5 2.5 0 0 1 21 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-8A2.5 2.5 0 0 1 5.5 6Z"
        fill="none"
        stroke={color}
        strokeWidth={1.6}
      />
      <Path d="m4 8 8 6 8-6" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
