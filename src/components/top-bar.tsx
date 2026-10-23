import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, MaxContentWidth, Radius, Spacing, Type } from '@/constants/theme';

/** Back button, screen title, and an optional action on the right, with the menu button last. */
export function TopBar({
  title,
  back = true,
  right,
  showMenu = true,
}: {
  title: string;
  back?: boolean;
  right?: ReactNode;
  showMenu?: boolean;
}) {
  return (
    <View style={styles.outer}>
      <View style={styles.bar}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={12}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/studio'))}>
            <Text style={styles.back}>‹ Back</Text>
          </Pressable>
        ) : null}
        <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
        <View style={styles.spacer} />
        {right}
        {showMenu ? <MenuButton /> : null}
      </View>
    </View>
  );
}

export function MenuButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open menu"
      hitSlop={12}
      onPress={() => router.push('/menu')}
      style={styles.menu}>
      <View style={styles.menuLine} />
      <View style={styles.menuLine} />
      <View style={styles.menuLine} />
    </Pressable>
  );
}

/** Small black pill, e.g. "Watch how it works · 90 sec" or "read this page". */
export function Pill({
  label,
  onPress,
  inverted,
}: {
  label: string;
  onPress?: () => void;
  inverted?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.pill, inverted && styles.pillInverted]}>
      <Text style={[styles.pillLabel, inverted && styles.pillLabelInverted]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: Colors.borderSoft,
    backgroundColor: Colors.background,
  },
  bar: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    minHeight: 52,
  },
  back: { ...Type.small, color: Colors.textSecondary },
  title: { ...Type.label, color: Colors.text, flexShrink: 1 },
  spacer: { flex: 1 },
  menu: { width: 22, gap: 4, paddingVertical: 4 },
  menuLine: { height: 2, borderRadius: 1, backgroundColor: Colors.text },
  pill: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
  },
  pillInverted: {
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  pillLabel: { ...Type.small, fontWeight: '600', color: Colors.onPrimary },
  pillLabelInverted: { color: Colors.text },
});
