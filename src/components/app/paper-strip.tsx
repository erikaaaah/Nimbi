import { useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, Image as SvgImage, Path } from 'react-native-svg';

import { textureLook } from '@/components/ds/art';
import { useTheme } from '@/components/ds/theme';

/**
 * Hand-cut corners for each strip: how far each corner (top-left, top-right, bottom-right,
 * bottom-left) sits off a true rectangle, in px. Hand-tuned so no two strips are cut alike.
 */
const CUTS: [number, number][][] = [
  [[-2, 1], [3, -1], [1, 2], [-3, -1]],
  [[1, -1], [-1, 2], [3, -2], [0, 1]],
  [[-3, 2], [2, 0], [-1, 1], [2, -2]],
  [[2, 0], [-2, -2], [1, 1], [-1, 2]],
  [[0, -2], [3, 1], [-2, 0], [1, 1]],
  [[-1, 1], [1, -1], [2, 2], [-2, 0]],
];

/**
 * A strip of paper cut with scissors (Figma P1): watercolor paper, sharp corners, edges a little
 * off true, a soft shadow under it. Paper is laid down, never stitched. Sits behind a card's content.
 */
export function PaperStrip({ cut = 0, pressed }: { cut?: number; pressed?: boolean }) {
  const { c, scheme } = useTheme();
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const clipId = `cut${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  // The watercolor paper, under a Surface wash so its tooth is barely there.
  const paper = textureLook('paper', scheme);
  const j = CUTS[cut % CUTS.length];
  const d = (dx: number, dy: number) =>
    size
      ? `M${j[0][0] + dx} ${j[0][1] + dy} L${size.w + j[1][0] + dx} ${j[1][1] + dy} L${size.w + j[2][0] + dx} ${size.h + j[2][1] + dy} L${j[3][0] + dx} ${size.h + j[3][1] + dy} Z`
      : '';
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {size ? (
        <Svg width={size.w + 8} height={size.h + 8} style={styles.svg}>
          <Path d={d(4 + 1, 4 + 3)} fill="#000" opacity={scheme === 'dark' ? 0.45 : 0.1} />
          <Defs>
            <ClipPath id={clipId}>
              <Path d={d(4, 4)} />
            </ClipPath>
          </Defs>
          <Path d={d(4, 4)} fill={c.surface} />
          <SvgImage href={paper.source} x={0} y={0} width={size.w + 8} height={size.h + 8} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
          <Path d={d(4, 4)} fill={pressed ? c.subtle : c.surface} opacity={pressed ? 0.85 : paper.tint} />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // The SVG is 4 px bigger on every side so the cut corners and shadow can poke out.
  svg: { position: 'absolute', left: -4, top: -4 },
});
