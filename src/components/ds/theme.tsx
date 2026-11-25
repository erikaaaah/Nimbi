import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { borderWidth, color, type, type Colors, type ColorScheme, type ColorToken, type TypeStyle } from '@/constants/tokens';

/* ------------------------------------------------------------------ theme */

const SchemeOverride = createContext<ColorScheme | null>(null);

/** Forces light or dark for everything inside it (the design system page uses this). Omit `scheme` to follow the device. */
export function ThemeProvider({ scheme, children }: { scheme?: ColorScheme; children: ReactNode }) {
  return <SchemeOverride.Provider value={scheme ?? null}>{children}</SchemeOverride.Provider>;
}

/** The current colors. Follows the device's light or dark setting unless a ThemeProvider overrides it. */
export function useTheme(): { scheme: ColorScheme; c: Colors } {
  const override = useContext(SchemeOverride);
  const device = useColorScheme();
  const scheme: ColorScheme = override ?? (device === 'dark' ? 'dark' : 'light');
  return { scheme, c: color[scheme] };
}

/* ------------------------------------------------------------- interaction */

/** The interactive states in the state matrix. Disabled and selected are props, not states. */
export type InteractionState = 'default' | 'hover' | 'pressed' | 'focused';

// Show the focus ring for keyboard focus only, not after a tap or click (like :focus-visible).
let keyboardModality = false;
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  window.addEventListener('keydown', () => (keyboardModality = true), true);
  window.addEventListener('pointerdown', () => (keyboardModality = false), true);
}

/**
 * Tracks hover (pointer devices only), pressed and keyboard focus for a Pressable.
 * `preview` pins a state so the design system page can show every cell of the matrix.
 */
export function useInteraction(preview?: InteractionState) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);

  const state: InteractionState =
    preview ?? (pressed ? 'pressed' : focused ? 'focused' : hovered ? 'hover' : 'default');

  const handlers = {
    onHoverIn: () => setHovered(true),
    onHoverOut: () => setHovered(false),
    onPressIn: () => setPressed(true),
    onPressOut: () => setPressed(false),
    onFocus: () => setFocused(keyboardModality || Platform.OS !== 'web'),
    onBlur: () => setFocused(false),
  };

  return { state, handlers, focused: preview ? preview === 'focused' : focused };
}

/* ------------------------------------------------------------------ text */

type TxtProps = TextProps & {
  variant?: TypeStyle;
  color?: ColorToken;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
};

/** Text in one of the Hallola type styles and a color token. */
export function Txt({ variant = 'body', color: tone = 'ink', style, children, ...rest }: TxtProps) {
  const { c } = useTheme();
  return (
    <Text {...rest} style={[type[variant], { color: c[tone] }, style]}>
      {children}
    </Text>
  );
}

/* ------------------------------------------------------------ focus ring */

/**
 * The 3 px Violet focus ring, drawn just outside the control. It always takes its space
 * (transparent when not focused), so focusing never shifts the layout.
 */
export function FocusRing({
  on,
  radius,
  style,
  children,
}: {
  on: boolean;
  radius: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { c } = useTheme();
  return (
    <View
      style={[
        styles.ring,
        { borderRadius: radius + borderWidth.focus, borderColor: on ? c.selected : 'transparent' },
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: borderWidth.focus, margin: -borderWidth.focus },
});
