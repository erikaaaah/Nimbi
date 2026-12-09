import Svg, { G, Line, Path } from 'react-native-svg';

import { figureArt, type FigureName } from './artwork';
import { useTheme } from './theme';

export type PersonStep = 'Height' | 'Chest' | 'Waist' | 'Hips' | 'Inseam' | 'Shoulders';
export type PetStep = 'Neck' | 'Chest' | 'Back length' | 'Belly' | 'Height' | 'Front leg';
export type MeasureStep = PersonStep | PetStep;

/** What to measure on a pet, in order. Pets are drawn side on, so a tape around the body shows as a line from back to belly. */
export const PET_STEPS: PetStep[] = ['Neck', 'Chest', 'Back length', 'Belly', 'Height', 'Front leg'];

/**
 * Where each tape goes on each pet figure, as points along the tape in the figure's own drawing
 * units (each figure stands on the floor at its bottom edge). Fitted by eye on the Figma figures;
 * if a figure is redrawn, check these against it.
 */
/** Height is just the top of the head: the tape runs beside the pet, from the floor up to that level. */
type PetMarks = Record<Exclude<PetStep, 'Height'>, [number, number][]> & { Height: [number, number] };
const PET_MARKS: Partial<Record<FigureName, PetMarks>> = {
  dog: {
    Neck: [[38, 24], [19, 32]],
    Chest: [[42, 26], [42, 58]],
    'Back length': [[38, 24], [48, 29], [60, 31], [72, 30.5], [80, 34.5], [87, 41]],
    Belly: [[60, 30], [60, 52]],
    Height: [20, 1],
    'Front leg': [[15, 58], [15, 96]],
  },
  cat: {
    Neck: [[30, 35], [9, 41]],
    Chest: [[35, 41], [35, 78]],
    'Back length': [[33, 39], [40, 42.5], [50, 40.5], [60, 38.5], [70, 38.5], [80, 41.5], [85, 46]],
    Belly: [[70, 39], [70, 72]],
    Height: [15, 16],
    'Front leg': [[8, 72], [8, 118]],
  },
  rabbit: {
    Neck: [[34, 54], [12, 60]],
    Chest: [[38, 59], [38, 88]],
    // A sitting rabbit's back is a curve, so the tape follows it.
    'Back length': [[40, 61], [55, 62], [64, 66], [70, 72], [75, 82], [77, 92], [77, 100]],
    Belly: [[58, 62], [58, 108]],
    Height: [18, 32],
    'Front leg': [[13, 86], [13, 117]],
  },
};
const isPet = (figure: FigureName) => figure in PET_MARKS;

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

/** True when the figure has measuring guides drawn for it (people and pets). */
export const hasMeasureGuides = (figure: FigureName) => figure in MARKS || isPet(figure);

const GUTTER = 10; // room on the right for the height line
const FLOOR = 119;

/**
 * A person or pet figure with the tape for one measurement drawn on it: an orange line with an
 * arrowhead at each end. For people, Height runs beside the figure, floor to head; Inseam runs
 * down between the legs, crotch to floor; the rest go across the body. Pets use PET_MARKS.
 */
export function MeasureFigure({ figure, step, height = 220 }: { figure: FigureName; step: MeasureStep | null; height?: number }) {
  const { c } = useTheme();
  const art = figureArt[figure];
  const marks = MARKS[figure] ?? MARKS.athletic!;
  const pet = PET_MARKS[figure];
  const vbW = art.width + GUTTER;
  const width = (vbW / art.height) * height;

  let line: [number, number, number, number] | null = null; // x1, y1, x2, y2
  // Pets: the tape as points; arrowheads point out from the first and last.
  // Pets face left, so their height tape stands in front of them, in a gutter on the left.
  const side = pet ? -GUTTER / 2 : art.width + GUTTER / 2;
  const head = pet?.Height;
  const tape: [number, number][] | null =
    pet && step === 'Height' && head ? [[side, art.height - 1], [side, head[1]]] : pet && step && step in pet ? pet[step as Exclude<PetStep, 'Height'>] : null;
  if (!pet && step === 'Height') line = [art.width + GUTTER / 2, 0.5, art.width + GUTTER / 2, FLOOR];
  if (!pet && step === 'Inseam') line = [marks.crotch[1], marks.crotch[0], marks.crotch[1], FLOOR - 1];
  const across = { Shoulders: marks.shoulders, Chest: marks.chest, Waist: marks.waist, Hips: marks.hips } as const;
  if (!pet && step && step in across) {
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
      viewBox={`${pet ? -GUTTER : 0} 0 ${vbW} ${art.height}`}
      accessibilityRole="image"
      accessibilityLabel={step ? `Figure showing where to measure ${step.toLowerCase()}` : 'Fit model figure'}>
      <Path d={art.wash} fill={c.inkMuted} opacity={0.25} />
      {art.outline.map((p, i) => (
        <Path key={i} d={p.d} fill={c.ink} fillRule={'evenOdd' in p ? 'evenodd' : 'nonzero'} />
      ))}
      {pet && step === 'Height' && head ? (
        // A dotted level line from the top of the head across to the tape.
        <Line x1={head[0]} y1={head[1]} x2={side} y2={head[1]} stroke={c.accent} strokeWidth={0.8} strokeDasharray="2 2" />
      ) : null}
      {tape ? (
        <G stroke={c.accent} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d={tape.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')} />
          <Path d={arrow(tape[0][0], tape[0][1], tape[0][0] - tape[1][0], tape[0][1] - tape[1][1])} />
          <Path
            d={arrow(
              tape[tape.length - 1][0],
              tape[tape.length - 1][1],
              tape[tape.length - 1][0] - tape[tape.length - 2][0],
              tape[tape.length - 1][1] - tape[tape.length - 2][1],
            )}
          />
        </G>
      ) : null}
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
