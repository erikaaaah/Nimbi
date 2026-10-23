import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, MaxContentWidth, Radius, Spacing, Type } from '@/constants/theme';

type TextProps = { children: ReactNode; style?: StyleProp<TextStyle> };

export function Title({ children, style }: TextProps) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Heading({ children, style }: TextProps) {
  return <Text style={[styles.heading, style]}>{children}</Text>;
}

export function Body({ children, style }: TextProps) {
  return <Text style={[styles.body, style]}>{children}</Text>;
}

export function Small({ children, style }: TextProps) {
  return <Text style={[styles.small, style]}>{children}</Text>;
}

/** Uppercase section label, e.g. "OR START WITH A PROMPT". */
export function Eyebrow({ children, style }: TextProps) {
  return <Text style={[styles.eyebrow, style]}>{children}</Text>;
}

/** Scrolling page column with safe-area padding. Leaves room at the bottom for the fairy. */
export function Screen({
  children,
  header,
  footer,
}: {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {header}
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.column}>{children}</View>
      </ScrollView>
      {footer}
    </SafeAreaView>
  );
}

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary';
  sublabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, variant = 'primary', sublabel, disabled, style }: ButtonProps) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sublabel ? `${label}. ${sublabel}` : label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.buttonPrimary : styles.buttonSecondary,
        sublabel && styles.buttonTall,
        (pressed || disabled) && styles.dimmed,
        style,
      ]}>
      <Text style={[styles.buttonLabel, primary && styles.onPrimary, sublabel && styles.leftAligned]}>
        {label}
      </Text>
      {sublabel ? (
        <Text style={[styles.small, styles.leftAligned, primary && styles.onPrimarySoft]}>{sublabel}</Text>
      ) : null}
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.dimmed]}>
      <Text style={[styles.chipLabel, selected && styles.onPrimary]}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow({ children }: { children: ReactNode }) {
  return <View style={styles.chipRow}>{children}</View>;
}

/** Outlined card. Tappable when onPress is given. */
export function Card({
  title,
  subtitle,
  children,
  onPress,
  dashed,
  style,
}: {
  title?: string;
  subtitle?: string;
  children?: ReactNode;
  onPress?: () => void;
  dashed?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const content = (
    <>
      {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
      {subtitle ? <Small style={styles.secondary}>{subtitle}</Small> : null}
      {children}
    </>
  );
  if (!onPress) {
    return <View style={[styles.card, dashed && styles.dashed, style]}>{content}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, dashed && styles.dashed, pressed && styles.dimmed, style]}>
      {content}
    </Pressable>
  );
}

/** Grey box standing in for an image, avatar render, or room illustration. */
export function Placeholder({
  caption,
  height = 280,
  children,
  style,
}: {
  caption: string;
  height?: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.placeholder, { height }, style]} accessibilityLabel={caption}>
      <Small style={styles.placeholderCaption}>{caption}</Small>
      {children}
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, alignItems: 'center', paddingBottom: 120 },
  column: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  title: { ...Type.title, color: Colors.text },
  heading: { ...Type.heading, color: Colors.text },
  body: { ...Type.body, color: Colors.textSecondary },
  small: { ...Type.small, color: Colors.textSecondary },
  eyebrow: { ...Type.eyebrow, color: Colors.textSecondary, textTransform: 'uppercase' },
  secondary: { color: Colors.textSecondary },
  button: {
    minHeight: 48,
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  buttonTall: { alignItems: 'flex-start', paddingVertical: Spacing.three, gap: Spacing.one },
  buttonPrimary: { backgroundColor: Colors.primary },
  buttonSecondary: { backgroundColor: Colors.background },
  buttonLabel: { ...Type.label, color: Colors.text },
  leftAligned: { textAlign: 'left' },
  onPrimary: { color: Colors.onPrimary },
  onPrimarySoft: { color: '#CFCFCF' },
  dimmed: { opacity: 0.6 },
  chip: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    minHeight: 40,
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: Colors.primary },
  chipLabel: { ...Type.small, fontWeight: '600', color: Colors.text },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  card: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.one,
    backgroundColor: Colors.background,
  },
  dashed: { borderStyle: 'dashed', borderColor: Colors.textMuted },
  cardTitle: { ...Type.label, color: Colors.text },
  placeholder: {
    backgroundColor: Colors.placeholder,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    overflow: 'hidden',
  },
  placeholderCaption: { color: Colors.textSecondary },
  divider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.textMuted,
    marginVertical: Spacing.two,
  },
});
