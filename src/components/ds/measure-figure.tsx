import Svg, { G, Line, Path } from 'react-native-svg';

import { figureArt, type FigureName } from './artwork';
import { useTheme } from './theme';

export type MeasureStep = 'Height' | 'Chest' | 'Waist' | 'Hips' | 'Inseam' | 'Shoulders';

/**
 * Where each tape goes on each person figure, in the figure's own drawing units
 * (every figure is 120 tall). [y, left x, right x] for lines across the body; crotch is
 * [y, x] for the inseam, which runs from there down to the floor. Fitted by eye on the
 * Figma figures; if a figure is redrawn, check these against it.
 */
type Marks = { shoulders: [number, number, number]; chest: [number, number, number]; waist: [number, number, number]; hips: [number, number, number]; crotch: [number, number] };
const MARKS: Partial<Record<FigureName, Marks>> = {
  child: { shoulders: [29, 5, 33.5], chest: [39, 10, 29], waist: [52, 10, 29], hips: [62, 9.5, 29.5], crotch: [68, 19.5] },
  baby: { shoulders: [34, 18, 48], chest: [46, 18, 48], waist: [58, 18, 48], hips: [70, 16, 50], crotch: [80, 31] },
  petite: { shoulders: [26, 5, 36], chest: [36, 13, 28], waist: [50, 14, 27], hips: [62, 10, 31], crotch: [66, 20.5] },
  slim: { shoulders: [26, 4, 35], chest: [35, 10.5, 28.5], waist: [50, 11, 28], hips: [60, 9, 30], crotch: [64, 19.5] },
  athletic: { shoulders: [24, 4, 47], chest: [36, 13, 38], waist: [52, 15, 36], hips: [63, 12, 39], crotch: [68, 25.5] },
  hourglass: { shoulders: [26, 4, 43], chest: [37, 11, 37], waist: [52, 13, 35], hips: [64, 8, 40], crotch: [68, 24] },
  pear: { shoulders: [27, 5, 46], chest: [37, 12, 39], waist: [52, 12, 39], hips: [66, 8, 43], crotch: [70, 25.5] },
  apple: { shoulders: [24, 4, 50], chest: [36, 11, 43], waist: [52, 10, 44], hips: [64, 11, 43], crotch: [66, 27] },
  'plus-size': { shoulders: [25, 6, 58], chest: [38, 15, 49], waist: [52, 12, 52], hips: [68, 11, 53], crotch: [70, 32] },
  'tall-and-broad': { shoulders: [23, 4, 50], chest: [36, 14, 40], waist: [52, 15, 39], hips: [63, 12, 42], crotch: [66, 27] },
};

/** True when the figure has measuring guides (people; pets have their own). */
export const hasMeasureGuides = (figure: FigureName) => figure in MARKS;

const GUTTER = 10; // room on the right for the height line
const FLOOR = 119;

/**
 * A person figure with the tape for one measurement drawn on it: an orange line with an
 * arrowhead at each end. Height runs beside the figure, floor to head; Inseam runs down
 * between the legs, crotch to floor; the rest go across the body.
 */
export function MeasureFigure({ figure, step, height = 220 }: { figure: FigureName; step: MeasureStep | null; height?: number }) {
  const { c } = useTheme();
  const art = figureArt[figure];
  const marks = MARKS[figure] ?? MARKS.athletic!;
  const vbW = art.width + GUTTER;
  const width = (vbW / art.height) * height;

  let line: [number, number, number, number] | null = null; // x1, y1, x2, y2
  if (step === 'Height') line = [art.width + GUTTER / 2, 0.5, art.width + GUTTER / 2, FLOOR];
  if (step === 'Inseam') line = [marks.crotch[1], marks.crotch[0], marks.crotch[1], FLOOR - 1];
  const across = { Shoulders: marks.shoulders, Chest: marks.chest, Waist: marks.waist, Hips: marks.hips } as const;
  if (step && step in across) {
    const [y, a, b] = across[step as keyof typeof across];
    line = [a, y, b, y];
  }

  // Arrowheads: a small V at each end, pointing outward along the line.
  const arrow = (x: number, y: number, dx: number, dy: number) => {
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const s = 2.6;
    return `M${x - ux * s - uy * s * 0.7} ${y - uy * s + ux * s * 0.7} L${x} ${y} L${x - ux * s + uy * s * 0.7} ${y - uy * s - ux * s * 0.7}`;
  };

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${vbW} ${art.height}`}
      accessibilityRole="image"
      accessibilityLabel={step ? `Figure showing where to measure ${step.toLowerCase()}` : 'Fit model figure'}>
      <Path d={art.wash} fill={c.inkMuted} opacity={0.25} />
      {art.outline.map((p, i) => (
        <Path key={i} d={p.d} fill={c.ink} fillRule={'evenOdd' in p ? 'evenodd' : 'nonzero'} />
      ))}
      {line ? (
        <G stroke={c.accent} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Line x1={line[0]} y1={line[1]} x2={line[2]} y2={line[3]} />
          <Path d={arrow(line[0], line[1], line[0] - line[2], line[1] - line[3])} />
          <Path d={arrow(line[2], line[3], line[2] - line[0], line[3] - line[1])} />
        </G>
      ) : null}
    </Svg>
  );
}
