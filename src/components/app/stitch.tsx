import { useId, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Image as SvgImage, Line, Path, Rect } from 'react-native-svg';

import { textureLook } from '@/components/ds/art';
import { useTheme } from '@/components/ds/theme';
import { screenMargin, space } from '@/constants/tokens';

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

/** The seam's wobble: a gentle rise and fall, like a line sewn by hand (from Erika's sketch). */
/**
 * How much of the background color covers each fabric on a seamed screen: quieter than the
 * textures' own tints, so fields and labels stay easy to read.
 */
export const SEAM_TINT = { top: 0.95, bottom: { light: 0.82, dark: 0.86 } } as const;

const wobble = (x: number) => 11 + 1.6 * Math.sin(x / 38) + 1.1 * Math.sin(x / 17 + 1.3);

/** Uneven cross stitches along the seam, the same every time (seeded). */
function stitchesFor(width: number) {
  let s = 7;
  const r = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: { x1: number; y1: number; x2: number; y2: number; w: number }[] = [];
  for (let x = -2; x < width + 6; x += 11 + r() * 3) {
    const cy = wobble(x);
    const len = 6 + r() * 3.5;
    const tilt = (r() - 0.4) * 3.2;
    const up = len * (0.45 + r() * 0.15);
    out.push({ x1: x - tilt / 2, y1: cy - up, x2: x + tilt / 2, y2: cy + len - up, w: 1.7 + r() * 0.5 });
  }
  return out;
}

/**
 * The hand-stitched seam (Figma: Stitch, Type=Seam) and the panel below it: two fabrics sewn
 * together on a slightly wobbly line with uneven cross stitches. Full bleed, edge to edge; the
 * stitches run off the screen. Above the line the screen's own fabric shows through untouched;
 * below it, the panel's oatmeal Linen (Night weave in Dark) is cut along the very same line, so
 * the two fabrics meet on the stitches with no straight edge anywhere. Use only at big section
 * breaks. Fields and cards sit on the fabric like pieces of paper.
 */
const SEAM_HEIGHT = 22;

export function SeamPanel({ children }: { children: ReactNode }) {
  const { c, scheme } = useTheme();
  const look = textureLook('linen', scheme);
  const tint = SEAM_TINT.bottom[scheme];
  const clipId = `seam${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const w = size?.width ?? 0;
  const h = size?.height ?? 0;
  const points: string[] = [];
  for (let x = -4; x <= w + 4; x += 4) points.push(`${x} ${wobble(x).toFixed(2)}`);
  return (
    <View
      style={{ marginHorizontal: -screenMargin, marginBottom: -space[32] }}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (!size || size.width !== width || size.height !== height) setSize({ width, height });
      }}>
      {size ? (
        <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no">
          <Defs>
            {/* The panel's fabric, cut along the stitch line. */}
            <ClipPath id={clipId}>
              <Path d={`M${points.join(' L')} L${w + 4} ${h} L-4 ${h} Z`} />
            </ClipPath>
          </Defs>
          <G clipPath={`url(#${clipId})`}>
            <SvgImage href={look.source} x={0} y={0} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
            <Rect x={0} y={0} width={w} height={h} fill={c.background} opacity={tint} />
          </G>
          <Path d={`M${points.join(' L')}`} fill="none" stroke={c.inkDisabled} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
          {stitchesFor(w).map((t, i) => (
            <Line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={c.inkDisabled} strokeWidth={t.w - 0.2} strokeLinecap="round" />
          ))}
        </Svg>
      ) : null}
      <View style={{ height: SEAM_HEIGHT }} />
      <View style={{ paddingHorizontal: screenMargin, paddingTop: space[16], paddingBottom: space[32] + space[16], gap: space[16] }}>{children}</View>
    </View>
  );
}
