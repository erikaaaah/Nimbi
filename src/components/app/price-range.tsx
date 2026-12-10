import { useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, space } from '@/constants/tokens';

/** The slider's top end. Anything at the top means "and up": $1,000+. */
export const PRICE_MAX = 1000;
const STEP = 25;
/** The handles never get closer than this, so both stay grabbable. */
const GAP = 50;
const HANDLE = 28;

export type PriceRangeValue = [number, number];
export const ANY_PRICE: PriceRangeValue = [0, PRICE_MAX];

const money = (n: number) => `$${n.toLocaleString('en-US')}${n >= PRICE_MAX ? '+' : ''}`;

/** The header text beside "Price": "$0 – $1,000+ · any price", or the range picked. */
export function priceSummary([min, max]: PriceRangeValue) {
  if (min === 0 && max >= PRICE_MAX) return `${money(0)} – ${money(PRICE_MAX)} · any price`;
  return `${money(min)} – ${money(max)}`;
}

const snap = (n: number) => Math.round(n / STEP) * STEP;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/**
 * Search · Price (Figma D3): a $0–$1,000+ track with two handles. Drag either handle, or with
 * a screen reader swipe up and down on it to move it $25 at a time.
 */
export function PriceRange({ value, onChange }: { value: PriceRangeValue; onChange: (v: PriceRangeValue) => void }) {
  const { c } = useTheme();
  const [width, setWidth] = useState(0);
  // Where the finger went down, and the handle's price then; the drag adds to it.
  const [start, setStart] = useState({ pageX: 0, price: 0 });

  const set = (which: 0 | 1, n: number) => {
    const [min, max] = value;
    const next: PriceRangeValue =
      which === 0 ? [clamp(snap(n), 0, max - GAP), max] : [min, clamp(snap(n), min + GAP, PRICE_MAX)];
    if (next[0] !== min || next[1] !== max) onChange(next);
  };

  // Plain responder props (not PanResponder), so every render's handlers see the current value and width.
  const drag = (which: 0 | 1) => ({
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: (e: GestureResponderEvent) => setStart({ pageX: e.nativeEvent.pageX, price: value[which] }),
    onResponderMove: (e: GestureResponderEvent) => {
      if (width > 0) set(which, start.price + ((e.nativeEvent.pageX - start.pageX) / width) * PRICE_MAX);
    },
  });

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width - HANDLE);
  const x = (n: number) => (n / PRICE_MAX) * width;
  const [min, max] = value;

  const handle = (which: 0 | 1) => {
    const n = value[which];
    const label = which === 0 ? 'Lowest price' : 'Highest price';
    return (
      <View
        {...drag(which)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: PRICE_MAX, now: n, text: money(n) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => set(which, n + (e.nativeEvent.actionName === 'increment' ? STEP : -STEP))}
        hitSlop={10}
        style={[
          styles.handle,
          { left: x(n), backgroundColor: c.surface, borderColor: c.accent },
        ]}
      />
    );
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.track} onLayout={onLayout}>
        <View style={[styles.rail, { backgroundColor: c.border }]} />
        <View style={[styles.rail, { left: HANDLE / 2 + x(min), width: x(max) - x(min), backgroundColor: c.accent }]} />
        {handle(0)}
        {handle(1)}
      </View>
      <View style={styles.ticks} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {[0, PRICE_MAX / 2, PRICE_MAX].map((t) => (
          <Txt key={t} variant="caption" color="inkMuted" style={styles.tick}>
            {`$${t.toLocaleString('en-US')}`}
          </Txt>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space[4] },
  track: { height: HANDLE + space[8], justifyContent: 'center' },
  rail: {
    position: 'absolute',
    left: HANDLE / 2,
    right: HANDLE / 2,
    height: 4,
    borderRadius: radius.pill,
  },
  handle: {
    position: 'absolute',
    width: HANDLE,
    height: HANDLE,
    borderRadius: radius.pill,
    borderWidth: borderWidth.strong,
    // A grab hand on the web; React Native's types only list 'auto' and 'pointer'.
    cursor: 'grab' as 'pointer',
  },
  ticks: { flexDirection: 'row', justifyContent: 'space-between' },
  tick: { fontFamily: font.text },
});
