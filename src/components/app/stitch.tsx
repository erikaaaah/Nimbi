import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Image as SvgImage, Line, Path, Rect } from 'react-native-svg';

import { Texture, textureLook } from '@/components/ds/art';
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
 * The hand-stitched seam (Figma: Stitch, Type=Seam): two fabrics sewn together on a slightly
 * wobbly line with uneven cross stitches. Full bleed, edge to edge; the stitches run off the
 * screen. Above the line it shows the screen's own fabric (pale linen, which reads as the plain
 * background), below it the panel's oatmeal linen. Use only at big section breaks, at the top of
 * a <SeamPanel>. Fields and cards sit on the fabric like pieces of paper.
 */
export function Seam() {
  const { c, scheme } = useTheme();
  // Above the line: the screen's pale linen, drawn here so it meets the stitches exactly.
  const top = textureLook('linenPale', scheme);
  const [width, setWidth] = useState(0);
  const points = [];
  for (let x = -4; x <= width + 4; x += 4) points.push(`${x} ${wobble(x).toFixed(2)}`);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height: 22 }}>
      {width ? (
        <Svg width={width} height={22}>
          <Defs>
            <ClipPath id="seam-top">
              <Path d={`M-4 0 L${width + 4} 0 L${[...points].reverse().join(' L')} Z`} />
            </ClipPath>
          </Defs>
          <G clipPath="url(#seam-top)">
            <SvgImage href={top.source} x={0} y={0} width={width} height={22} preserveAspectRatio="xMidYMid slice" />
            <Rect x={-4} y={0} width={width + 8} height={22} fill={c.background} opacity={SEAM_TINT.top} />
          </G>
          <Path d={`M${points.join(' L')}`} fill="none" stroke={c.ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
          {stitchesFor(width).map((t, i) => (
            <Line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={c.ink} strokeWidth={t.w} strokeLinecap="round" />
          ))}
        </Svg>
      ) : null}
    </View>
  );
}

/** The lower fabric: a full-bleed oatmeal Linen panel (Night weave in Dark) that starts with the seam and runs to the end of the screen. */
export function SeamPanel({ children }: { children: ReactNode }) {
  const { scheme } = useTheme();
  return (
    <Texture name="linen" flat tint={SEAM_TINT.bottom[scheme]} style={{ marginHorizontal: -screenMargin, marginBottom: -space[32] }}>
      <Seam />
      <View style={{ paddingHorizontal: screenMargin, paddingTop: space[16], paddingBottom: space[32] + space[16], gap: space[16] }}>{children}</View>
    </Texture>
  );
}
