import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';

import { ChevronRight } from '@/components/ds/icons';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import type { MyFitModel } from '@/lib/my-fit-models';

import { Avatar, TextLink } from './blocks';

/** "Child · measured Oct 12", "Adult · measured Sep 15", "Dog · measured Oct 5" (Figma C1b). */
export function fitModelSummary(m: MyFitModel) {
  const what = m.kind === 'pet' ? m.figure.replace(/^./, (x) => x.toUpperCase()) : m.kind === 'child' ? 'Child' : 'Adult';
  // A bare "2026-10-12" is read as UTC midnight, which is Oct 11 in California: read it as a local day.
  const day = /^\d{4}-\d{2}-\d{2}$/.test(m.updatedAt) ? new Date(`${m.updatedAt}T12:00:00`) : new Date(m.updatedAt);
  const when = day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${what} · measured ${when}`;
}

/** Initials in a circle, or a paw print for a pet. */
export function FitModelAvatar({ model, size = 36 }: { model: MyFitModel; size?: number }) {
  const { c } = useTheme();
  if (model.kind !== 'pet') return <Avatar name={model.name} size={size} />;
  const s = size * 0.5;
  return (
    <View
      style={[styles.paw, { width: size, height: size, borderRadius: size / 2, backgroundColor: c.subtle, borderColor: c.border }]}
      accessibilityLabel={model.name}>
      <Svg width={s} height={s} viewBox="0 0 24 24">
        <Ellipse cx={12} cy={16} rx={5} ry={4.2} fill={c.inkMuted} />
        <Circle cx={5} cy={10} r={2.2} fill={c.inkMuted} />
        <Circle cx={9.2} cy={5.6} r={2.3} fill={c.inkMuted} />
        <Circle cx={14.8} cy={5.6} r={2.3} fill={c.inkMuted} />
        <Circle cx={19} cy={10} r={2.2} fill={c.inkMuted} />
      </Svg>
    </View>
  );
}

/**
 * The open "Who is it for?" picker (Figma C1b): the chosen fit model in a strong outline
 * with a chevron up, then your fit models with a check on the chosen one, and + Add a fit model.
 */
export function FitModelMenu({
  models,
  value,
  onChange,
  onClose,
  onAdd,
}: {
  models: MyFitModel[];
  value?: MyFitModel;
  onChange: (id: string) => void;
  onClose: () => void;
  onAdd: () => void;
}) {
  const { c } = useTheme();
  return (
    <View style={styles.wrap}>
      {value ? (
        <Pressable
          accessibilityRole="button"
          aria-expanded
          accessibilityLabel={`${value.name}, ${fitModelSummary(value)}. Close the list`}
          onPress={onClose}
          style={[styles.field, { backgroundColor: c.surface, borderColor: c.ink }]}>
          <FitModelAvatar model={value} size={52} />
          <View style={styles.flex}>
            <Txt variant="bodyStrong">{value.name}</Txt>
            <Txt color="inkMuted">{fitModelSummary(value)}</Txt>
          </View>
          <View style={styles.up}>
            <ChevronRight color={c.ink} size={20} />
          </View>
        </Pressable>
      ) : null}
      <Txt variant="caption" color="inkMuted">
        From your fit models
      </Txt>
      <View style={[styles.menu, { backgroundColor: c.surface, borderColor: c.border, boxShadow: `0 6px 18px ${c.border}` }]} accessibilityRole="radiogroup">
        {models.map((m) => {
          const on = m.id === value?.id;
          return (
            <Pressable
              key={m.id}
              accessibilityRole="radio"
              aria-checked={on}
              accessibilityLabel={`${m.name}, ${fitModelSummary(m)}`}
              onPress={() => onChange(m.id)}
              style={({ pressed }) => [styles.option, (on || pressed) && { backgroundColor: c.subtle }]}>
              <FitModelAvatar model={m} />
              <View style={styles.flex}>
                <Txt variant="bodyStrong">{m.name}</Txt>
                <Txt color="inkMuted">{fitModelSummary(m)}</Txt>
              </View>
              {on ? <Txt variant="headingSmall">✓</Txt> : null}
            </Pressable>
          );
        })}
        <View style={[styles.addRow, { borderTopColor: c.border }]}>
          <TextLink label="+ Add a fit model" underline={false} onPress={onAdd} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  wrap: { gap: space[8] },
  paw: { alignItems: 'center', justifyContent: 'center', borderWidth: borderWidth.default },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[16],
    padding: space[16],
    borderRadius: radius.medium,
    borderWidth: borderWidth.strong,
  },
  // The chevron points up while the list is open.
  up: { transform: [{ rotate: '-90deg' }] },
  menu: { borderRadius: radius.large, borderWidth: borderWidth.default, overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'center', gap: space[16], paddingHorizontal: space[16], paddingVertical: space[16] },
  addRow: { borderTopWidth: borderWidth.default, paddingHorizontal: space[16], paddingVertical: space[8] },
});
