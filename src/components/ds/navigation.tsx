import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { borderWidth, hitTarget, screenMargin, space } from '@/constants/tokens';

import { type TabIconName } from './artwork';
import { BackButton } from './controls';
import { ChevronRight, TabIcon } from './icons';
import { FocusRing, Txt, useInteraction, useTheme, type InteractionState } from './theme';

/* --------------------------------------------------------------- Tab item */

/** The three main tabs (v3). Market lives under Discover; + Post is reached from Projects. */
export type AppTab = 'discover' | 'projects' | 'profile';

export const TABS: { name: AppTab; label: string }[] = [
  { name: 'discover', label: 'Discover' },
  { name: 'projects', label: 'Projects' },
  { name: 'profile', label: 'Profile' },
];

/** One of the bottom tabs. Selected = Orange icon + Orange Pressed label. */
export function TabItem({
  name,
  label,
  selected,
  onPress,
  previewState,
}: {
  name: TabIconName;
  label: string;
  selected?: boolean;
  onPress?: () => void;
  previewState?: InteractionState;
}) {
  const { c } = useTheme();
  const { state, handlers, focused } = useInteraction(previewState);
  const pressed = state === 'pressed' && !selected;
  const icon = selected ? c.accent : pressed ? c.ink : c.inkMuted;
  const text = selected ? c.accentPressed : pressed ? c.ink : c.inkMuted;
  return (
    <FocusRing on={focused} radius={8} style={styles.tabSlot}>
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel={label}
        aria-selected={!!selected}
        onPress={onPress}
        {...handlers}
        style={[styles.tab, pressed && { backgroundColor: c.subtle }]}>
        <TabIcon name={name} color={icon} />
        <Txt variant="caption" style={{ color: text }}>
          {label}
        </Txt>
      </Pressable>
    </FocusRing>
  );
}

/* ---------------------------------------------------------------- Tab bar */

/**
 * Bottom navigation on every main screen: three Tab items, one Selected. White fill, 1 px
 * top border. Pass the device's bottom safe-area inset as `inset`.
 */
export function TabBar({
  active,
  onChange,
  inset = 0,
}: {
  /** The lit tab. Omit on screens outside the tabs (Inbox, Notifications). */
  active?: AppTab;
  onChange?: (name: AppTab) => void;
  inset?: number;
}) {
  const { c } = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.tabBar, { backgroundColor: c.surface, borderTopColor: c.border, paddingBottom: space[8] + inset }]}>
      {TABS.map((t) => (
        <TabItem key={t.name} {...t} selected={t.name === active} onPress={() => onChange?.(t.name)} />
      ))}
    </View>
  );
}

/* ---------------------------------------------------------------- Top bar */

/**
 * Every screen. Paper fill, 20 px screen margin, 16 top and bottom. Left and right slots are
 * 96 wide so the title stays centred. Optional action in Orange Pressed.
 */
export function TopBar({
  title,
  titleNode,
  onBack,
  action,
  onAction,
  right,
  tone = 'background',
  wide,
}: {
  title: string;
  /** The title node takes the whole bar beside Back, with no right slot (the search field in Figma D3t). */
  wide?: boolean;
  /** The bar's fill: the page ground, or Linen when it sits on a header band (onboarding questions). */
  tone?: 'background' | 'subtle';
  /** Replaces the title text (e.g. an avatar and a name in a conversation). `title` stays the accessible name. */
  titleNode?: ReactNode;
  onBack?: () => void;
  action?: string;
  onAction?: () => void;
  /** Anything else for the right slot, such as "Alerts · 2" or a ⋯ menu. */
  right?: ReactNode;
}) {
  const { c } = useTheme();
  return (
    <View style={[styles.topBar, { backgroundColor: c[tone] }]}>
      <View style={wide ? styles.slotNarrow : styles.slot}>{onBack ? <BackButton iconOnly onPress={onBack} /> : null}</View>
      {wide && titleNode ? (
        <View accessibilityLabel={title} style={styles.flex}>
          {titleNode}
        </View>
      ) : titleNode ? (
        <View accessibilityRole="header" accessibilityLabel={title} style={styles.titleNode}>
          {titleNode}
        </View>
      ) : (
        <Txt variant="bodyStrong" accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </Txt>
      )}
      <View style={[styles.slot, styles.slotRight, wide && styles.hidden]}>
        {right}
        {action ? (
          <Pressable accessibilityRole="button" onPress={onAction} hitSlop={12} style={styles.action}>
            <Txt variant="bodyStrong" color="accentPressed">
              {action}
            </Txt>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/* --------------------------------------------------------------- Menu row */

/** Settings and account lists. Full-width row, divider on the bottom only. The whole row is the tap target. */
export function MenuRow({
  label,
  value,
  disabled,
  onPress,
  trailing,
  previewState,
}: {
  label: string;
  value?: string;
  disabled?: boolean;
  onPress?: () => void;
  trailing?: ReactNode;
  previewState?: InteractionState;
}) {
  const { c } = useTheme();
  const { state, handlers, focused } = useInteraction(previewState);
  const fill = disabled ? c.surface : state === 'pressed' ? c.subtle : state === 'hover' ? c.background : c.surface;
  return (
    <FocusRing on={focused && !disabled} radius={0}>
      <Pressable
        accessibilityRole="button"
        aria-disabled={!!disabled}
        disabled={disabled}
        onPress={onPress}
        {...handlers}
        style={[styles.menuRow, { backgroundColor: fill, borderBottomColor: c.border }]}>
        <Txt color={disabled ? 'inkDisabled' : 'ink'} style={styles.menuLabel}>
          {label}
        </Txt>
        {value ? (
          <Txt variant="caption" color={disabled ? 'inkDisabled' : 'inkMuted'}>
            {value}
          </Txt>
        ) : null}
        {trailing ?? <ChevronRight color={disabled ? c.inkDisabled : c.inkMuted} />}
      </Pressable>
    </FocusRing>
  );
}

const styles = StyleSheet.create({
  tabSlot: { flex: 1 },
  tab: { alignItems: 'center', gap: 2, paddingVertical: space[8], borderRadius: 8, minHeight: hitTarget },
  tabBar: { flexDirection: 'row', borderTopWidth: borderWidth.default, paddingTop: space[4], paddingHorizontal: space[8] },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: screenMargin,
    paddingVertical: space[8],
    minHeight: 56,
  },
  slot: { width: 96, alignItems: 'flex-start' },
  slotNarrow: { width: 52, alignItems: 'flex-start' },
  flex: { flex: 1 },
  hidden: { display: 'none' },
  slotRight: { alignItems: 'flex-end' },
  title: { flex: 1, textAlign: 'center' },
  titleNode: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[8] },
  action: { minHeight: hitTarget, justifyContent: 'center' },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    paddingHorizontal: space[16],
    minHeight: 52,
    borderBottomWidth: borderWidth.default,
  },
  menuLabel: { flex: 1 },
});
