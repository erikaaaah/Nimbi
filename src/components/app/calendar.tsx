import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const WEEK_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** "Fri, Oct 24": how a date reads in a field. */
export function formatDay(d: Date) {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** "in 3 weeks": how far off a date is, for the field's second line. */
export function fromToday(d: Date) {
  const days = Math.round((startOfDay(d).getTime() - startOfDay(new Date()).getTime()) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days < 14) return `In ${days} days`;
  return `In ${Math.round(days / 7)} weeks`;
}

/**
 * A month calendar for picking one day. Days before `min` (default today) can't be picked.
 * Selected day: ink fill, like a selected chip. Today: an outline.
 */
export function Calendar({ value, onChange, min }: { value?: Date | null; onChange: (d: Date) => void; min?: Date }) {
  const { c } = useTheme();
  const today = startOfDay(new Date());
  const floor = startOfDay(min ?? today);
  const [month, setMonth] = useState(() => {
    const d = value ?? floor;
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const first = month.getDay();
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: first }, () => null),
    ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  const canGoBack = month > new Date(floor.getFullYear(), floor.getMonth(), 1);
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          disabled={!canGoBack}
          hitSlop={8}
          onPress={() => shift(-1)}
          style={styles.arrow}>
          <Txt variant="headingSmall" color={canGoBack ? 'ink' : 'inkDisabled'}>
            ‹
          </Txt>
        </Pressable>
        <Txt variant="bodyStrong" accessibilityRole="header">
          {MONTHS[month.getMonth()]} {month.getFullYear()}
        </Txt>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" hitSlop={8} onPress={() => shift(1)} style={styles.arrow}>
          <Txt variant="headingSmall">›</Txt>
        </Pressable>
      </View>

      <View style={styles.row}>
        {WEEK.map((d, i) => (
          <View key={i} style={styles.cell}>
            <Txt variant="label" color="inkMuted" accessibilityLabel={WEEK_FULL[i]}>
              {d}
            </Txt>
          </View>
        ))}
      </View>

      {weeks.map((week, w) => (
        <View key={w} style={styles.row}>
          {week.map((d, i) => {
            if (!d) return <View key={i} style={styles.cell} />;
            const off = d < floor;
            const on = !!value && sameDay(d, value);
            const isToday = sameDay(d, today);
            return (
              <View key={i} style={styles.cell}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${WEEK_FULL[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}${isToday ? ', today' : ''}`}
                  accessibilityState={{ selected: on, disabled: off }}
                  disabled={off}
                  onPress={() => onChange(d)}
                  style={({ pressed }) => [
                    styles.day,
                    isToday && !on && { borderWidth: 1, borderColor: c.borderStrong },
                    pressed && !on && { backgroundColor: c.subtle },
                    on && { backgroundColor: c.ink },
                  ]}>
                  <Txt variant={on || isToday ? 'bodyStrong' : 'body'} color={on ? 'onInk' : off ? 'inkDisabled' : 'ink'}>
                    {d.getDate()}
                  </Txt>
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space[4] },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space[8] },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.medium },
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  day: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
