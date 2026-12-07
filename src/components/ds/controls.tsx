import { useState, type ReactNode } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { borderWidth, elevation, hitTarget, radius, shadow, space, type } from '@/constants/tokens';

import { ChevronLeft, SewnButton } from './icons';
import { FocusRing, Txt, useInteraction, useTheme, type InteractionState } from './theme';

/** Every interactive component takes `previewState` to pin a state for the design system page. */
type Preview = { previewState?: InteractionState };

/* ----------------------------------------------------------------- Button */

export type ButtonVariant = 'primary' | 'secondary' | 'link';

/**
 * Primary = what you do (one per screen), raised on a 3 px Orange Pressed edge and flat when
 * pressed. Secondary = an alternative path. Link = inline navigation. Disabled is flat and
 * not focusable. `block` stretches it to the full width (the onboarding "3D" button).
 */
export function Button({
  label,
  variant = 'primary',
  disabled,
  block,
  onPress,
  accessibilityLabel,
  previewState,
  style,
  small,
}: {
  label: string;
  variant?: ButtonVariant;
  disabled?: boolean;
  block?: boolean;
  /** Smaller label (Body strong) and padding, for two or three buttons side by side. */
  small?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
} & Preview) {
  const { c } = useTheme();
  const { state, handlers, focused } = useInteraction(previewState);
  const s = disabled ? 'disabled' : state;

  let box: ViewStyle;
  let text: string;
  let underline = false;

  if (variant === 'primary') {
    const fill = { disabled: c.disabled, pressed: c.accentPressed, hover: c.accentHover, focused: c.accent, default: c.accent }[s];
    const raised = s !== 'disabled' && s !== 'pressed';
    box = {
      backgroundColor: fill,
      boxShadow: raised
        ? `0 ${elevation.raised}px 0 ${c.raisedEdge}`
        : s === 'pressed'
          ? `inset 0 ${elevation.raised}px 0 ${shadow.buttonInner}`
          : undefined,
      // Always an array: on native, a transform that goes away between renders is sent as null and crashes.
      transform: [{ translateY: s === 'pressed' ? elevation.raised : 0 }],
    };
    text = s === 'disabled' ? c.inkDisabled : c.onAccent;
  } else if (variant === 'secondary') {
    box = {
      backgroundColor: { disabled: c.disabled, pressed: c.ink, hover: c.subtle, focused: c.surface, default: c.surface }[s],
      borderWidth: borderWidth.strong,
      borderColor: s === 'disabled' ? c.border : c.ink,
    };
    text = s === 'disabled' ? c.inkDisabled : s === 'pressed' ? c.onInk : c.ink;
  } else {
    box = { backgroundColor: s === 'pressed' ? c.subtle : 'transparent', paddingHorizontal: space[8], minHeight: hitTarget };
    text = { disabled: c.inkDisabled, pressed: c.accentPressed, hover: c.ink, focused: c.accentPressed, default: c.accentPressed }[s];
    underline = s === 'default' || s === 'focused' || s === 'pressed';
  }

  const r = variant === 'link' ? radius.small : radius.medium;

  return (
    <FocusRing on={focused && !disabled} radius={r} style={[block ? styles.block : styles.inline, style]}>
      <Pressable
        accessibilityRole={variant === 'link' ? 'link' : 'button'}
        accessibilityLabel={accessibilityLabel ?? label}
        aria-disabled={!!disabled}
        disabled={disabled}
        focusable={!disabled}
        onPress={onPress}
        {...handlers}
        style={[styles.button, { borderRadius: r }, variant !== 'link' && (small ? styles.buttonSmall : styles.buttonSized), box]}>
        <Txt
          variant={variant === 'link' || small ? 'bodyStrong' : 'button'}
          style={{ color: text, textDecorationLine: underline ? 'underline' : 'none' }}>
          {label}
        </Txt>
      </Pressable>
    </FocusRing>
  );
}

/* ------------------------------------------------------------ Back button */

/** Top bar back link: chevron + "Back". Hit area 44 × 44. No hover tint. */
export function BackButton({
  label = 'Back',
  iconOnly,
  onPress,
  disabled,
  previewState,
}: {
  label?: string;
  /** Just the chevron, as in the top bar. `label` stays the accessible name. */
  iconOnly?: boolean;
  onPress?: () => void;
  disabled?: boolean;
} & Preview) {
  const { c } = useTheme();
  const { state, handlers, focused } = useInteraction(previewState);
  const tone = disabled ? c.inkDisabled : state === 'pressed' ? c.inkMuted : c.ink;
  return (
    <FocusRing on={focused && !disabled} radius={radius.small} style={styles.inline}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        aria-disabled={!!disabled}
        disabled={disabled}
        onPress={onPress}
        {...handlers}
        style={styles.back}>
        <ChevronLeft color={tone} />
        {iconOnly ? null : <Txt style={{ color: tone }}>{label}</Txt>}
      </Pressable>
    </FocusRing>
  );
}

/* ------------------------------------------------------------------- Chip */

/** Filters and choices. Selected = Graphite fill. Fully round. Caption text. */
export function Chip({
  label,
  selected,
  disabled,
  onPress,
  previewState,
}: { label: string; selected?: boolean; disabled?: boolean; onPress?: () => void } & Preview) {
  const { c } = useTheme();
  const { state, handlers, focused } = useInteraction(previewState);

  let fill: string = c.surface;
  let border: string = c.border;
  let text: string = c.ink;
  if (disabled) {
    fill = c.background;
    text = c.inkDisabled;
  } else if (selected) {
    fill = c.ink;
    border = c.ink;
    text = c.onInk;
  } else if (state === 'pressed') {
    fill = c.subtle;
    border = c.ink;
  } else if (state === 'hover') {
    border = c.inkMuted;
  }

  return (
    <FocusRing on={focused && !disabled} radius={radius.pill} style={styles.inline}>
      <Pressable
        accessibilityRole="button"
        aria-selected={!!selected} aria-disabled={!!disabled}
        disabled={disabled}
        onPress={onPress}
        {...handlers}
        style={[styles.chip, { backgroundColor: fill, borderColor: border }]}>
        <Txt variant="caption" style={{ color: text }}>
          {label}
        </Txt>
      </Pressable>
    </FocusRing>
  );
}

/* -------------------------------------------------------------------- Tag */

export type TagKind = 'commission' | 'project' | 'done' | 'new' | 'forSale';

/** Read-only labels. Chartreuse and Sunbeam always carry Graphite text. */
export function Tag({ kind, label }: { kind: TagKind; label: string }) {
  const { c } = useTheme();
  const look = {
    commission: { backgroundColor: c.ink, color: c.onInk },
    project: { backgroundColor: c.selected, color: c.onAccent },
    done: { backgroundColor: c.success, color: c.onStatus },
    new: { backgroundColor: c.attention, color: c.onStatus },
    forSale: { backgroundColor: c.surface, color: c.ink, borderColor: c.border, borderWidth: borderWidth.default },
  }[kind];
  return (
    <View style={[styles.tag, look]}>
      <Txt variant="caption" style={{ color: look.color }}>
        {label}
      </Txt>
    </View>
  );
}

/* ------------------------------------------------------------------ Check */

/**
 * The selection mark, 40 px. On = the orange sewn button; Off = an empty round outline;
 * Error = outline in Alert; Disabled = 40% strength. Lives inside Option card.
 */
export function Check({
  on,
  disabled,
  error,
  focused,
}: {
  on?: boolean;
  disabled?: boolean;
  error?: boolean;
  focused?: boolean;
}) {
  const { c } = useTheme();
  const mark = on ? (
    <View style={{ opacity: disabled ? 0.4 : 1 }}>
      <SewnButton fill={disabled ? c.inkDisabled : c.accent} edge={c.raisedEdge} stitch={c.stitch} />
    </View>
  ) : (
    <View
      style={[
        styles.checkOff,
        {
          backgroundColor: disabled ? c.background : c.surface,
          borderColor: error ? c.alert : disabled ? c.border : c.inkMuted,
        },
      ]}
    />
  );
  return (
    <FocusRing on={!!focused} radius={20} style={styles.inline}>
      {mark}
    </FocusRing>
  );
}

/* ------------------------------------------------------------ Option card */

/**
 * One choice in a question (onboarding, + Post). Selected = 2 px Graphite outline, the sewn
 * button and words in Orange Pressed. Error = 2 px Alert outline when a required question
 * has no answer.
 */
export function OptionCard({
  title,
  description,
  selected,
  disabled,
  error,
  onPress,
  previewState,
}: {
  title: string;
  description?: string;
  selected?: boolean;
  disabled?: boolean;
  error?: boolean;
  onPress?: () => void;
} & Preview) {
  const { c } = useTheme();
  const { state, handlers, focused } = useInteraction(previewState);

  let fill: string = c.surface;
  let border: string = c.border;
  let bw: number = borderWidth.default;
  let words: string = c.ink;
  let sub: string = c.inkMuted;

  if (disabled) {
    fill = c.background;
    words = sub = c.inkDisabled;
  } else if (selected) {
    // Week 8: selected options are outlined in Graphite (Figma O5bs), not Violet.
    border = c.ink;
    bw = borderWidth.strong;
    words = sub = c.accentPressed;
  } else if (error) {
    border = c.alert;
    bw = borderWidth.strong;
  } else if (state === 'pressed') {
    fill = c.subtle;
  } else if (state === 'hover') {
    border = c.inkMuted;
  }

  return (
    <FocusRing on={focused && !disabled} radius={radius.medium}>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={description ? `${title}. ${description}` : title}
        aria-checked={!!selected} aria-disabled={!!disabled}
        disabled={disabled}
        onPress={onPress}
        {...handlers}
        style={[
          styles.option,
          { backgroundColor: fill, borderColor: border, borderWidth: bw, padding: space[16] - (bw - 1) },
        ]}>
        <View style={styles.optionText}>
          <Txt variant="bodyStrong" style={{ color: words }}>
            {title}
          </Txt>
          {description ? (
            <Txt variant="caption" style={{ color: sub }}>
              {description}
            </Txt>
          ) : null}
        </View>
        <Check on={selected} disabled={disabled} error={error && !selected} />
      </Pressable>
    </FocusRing>
  );
}

/* ----------------------------------------------------------- Photo option */

/**
 * Pick a look or theme by photo. Selected = Violet stitching (2 px dashed) and the label
 * in Orange Pressed. Use real makers' photos.
 */
export function PhotoOption({
  label,
  source,
  selected,
  disabled,
  onPress,
  previewState,
}: {
  label: string;
  source?: ImageSourcePropType;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
} & Preview) {
  const { c } = useTheme();
  const { state, handlers, focused } = useInteraction(previewState);

  let fill: string = c.surface;
  let border: string = c.border;
  let bw: number = borderWidth.default;
  let text: string = c.ink;
  if (disabled) {
    fill = c.background;
    text = c.inkDisabled;
  } else if (selected) {
    // Week 8: selected options are outlined in Graphite (Figma O5bs), not Violet.
    border = c.ink;
    bw = borderWidth.strong;
    text = c.accentPressed;
  } else if (state === 'pressed') {
    fill = c.background;
    border = c.ink;
  } else if (state === 'hover') {
    border = c.inkMuted;
  }

  return (
    <FocusRing on={focused && !disabled} radius={radius.medium} style={styles.inline}>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={label}
        aria-checked={!!selected} aria-disabled={!!disabled}
        disabled={disabled}
        onPress={onPress}
        {...handlers}
        style={[
          styles.photoOption,
          {
            backgroundColor: fill,
            borderColor: border,
            borderWidth: bw,
            borderStyle: selected && !disabled ? 'dashed' : 'solid',
            padding: space[8] - (bw - 1),
          },
        ]}>
        <View style={[styles.photo, { backgroundColor: disabled ? c.disabled : c.subtle }]}>
          {source ? <Image source={source} style={[styles.fill, disabled && styles.faded]} /> : null}
        </View>
        <Txt variant="caption" style={{ color: text }}>
          {label}
        </Txt>
      </Pressable>
    </FocusRing>
  );
}

/* ----------------------------------------------------- Photo tile (proto) */

/**
 * Picture choices in onboarding (styles, crafts). Stitched border inside the tile;
 * Selected = Violet stitches and an Orange name; Disabled at 40%.
 */
export function PhotoTile({
  label,
  source,
  selected,
  disabled,
  onPress,
  previewState,
  fill,
}: {
  label: string;
  source?: ImageSourcePropType;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** Stretch to the width of its column (onboarding grids) instead of the fixed 168. */
  fill?: boolean;
} & Preview) {
  const { c } = useTheme();
  const { handlers, focused } = useInteraction(previewState);
  const stitch = selected ? c.selected : c.onAccent;
  return (
    <FocusRing on={focused && !disabled} radius={radius.medium} style={fill ? styles.tileFill : styles.inline}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        aria-checked={!!selected} aria-disabled={!!disabled}
        disabled={disabled}
        onPress={onPress}
        {...handlers}
        style={[
          styles.tile,
          fill && styles.tileWide,
          // Stitch color rule: thread purple draws attention (selected), gray stays quiet (not selected).
          { backgroundColor: c.subtle, borderColor: disabled ? c.border : selected ? c.selected : c.inkDisabled, opacity: disabled ? 0.4 : 1 },
        ]}>
        {source ? <Image source={source} style={styles.tilePhoto} resizeMode="cover" /> : null}
        <Scrim />
        <View style={[styles.tileStitch, { borderColor: stitch }]} />
        <Txt variant="bodyStrong" style={{ color: selected ? c.accent : c.onAccent }}>
          {label}
        </Txt>
      </Pressable>
    </FocusRing>
  );
}

/** Bottom-heavy dark gradient over a photo so a white label always reads (Figma shade-0 → shade-60). */
function Scrim() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1 1">
      <Defs>
        <LinearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0.35" stopColor={shadow.scrimTop.slice(0, 7)} stopOpacity={0} />
          <Stop offset="1" stopColor={shadow.scrimBottom.slice(0, 7)} stopOpacity={0.6} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="1" height="1" fill="url(#scrim)" />
    </Svg>
  );
}

/* ---------------------------------------------------------- Input/Textarea */

/**
 * Label + field + helper. Focused = 2 px ink border. Error = 2 px Alert border and the
 * helper becomes the error message in Alert. `multiline` makes it a Textarea (120 tall, grows).
 */
export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  helper,
  error,
  disabled,
  multiline,
  previewState,
  inputProps,
  hideLabel,
}: {
  label: string;
  /** Keep the label for screen readers only, when the placeholder already says it (a search field). */
  hideLabel?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  helper?: string;
  /** The error message. When set, it replaces the helper. */
  error?: string;
  disabled?: boolean;
  multiline?: boolean;
  /** Keyboard, autofill and secure-entry settings passed straight to the TextInput. */
  inputProps?: Omit<TextInputProps, 'value' | 'onChangeText' | 'placeholder' | 'editable' | 'multiline' | 'style'>;
} & Preview) {
  const { c } = useTheme();
  const [focusedReal, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const focused = previewState ? previewState === 'focused' || previewState === 'pressed' : focusedReal;
  const hover = previewState ? previewState === 'hover' : hovered;

  let border: string = c.border;
  let bw: number = borderWidth.default;
  if (disabled) border = c.border;
  else if (error) {
    border = c.alert;
    bw = borderWidth.strong;
  } else if (focused) {
    border = c.ink;
    bw = borderWidth.strong;
  } else if (hover) border = c.inkMuted;

  const message = error ?? helper;

  return (
    <View style={styles.field}>
      {hideLabel ? null : (
        <Txt variant="label" color={disabled ? 'inkDisabled' : 'ink'} style={styles.fieldLabel}>
          {label}
        </Txt>
      )}
      <View
        // Hover is a web-only nicety; the field itself still takes the tap.
        {...({ onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false) } as object)}>
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          accessibilityHint={message}
          editable={!disabled}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={disabled ? c.inkDisabled : c.inkMuted}
          multiline={multiline}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            type.body,
            styles.input,
            multiline && styles.textarea,
            {
              color: disabled ? c.inkDisabled : c.ink,
              backgroundColor: disabled ? c.background : c.surface,
              borderColor: border,
              borderWidth: bw,
              paddingHorizontal: space[12] - (bw - 1),
            },
          ]}
        />
      </View>
      {message ? (
        <Txt variant="caption" color={error ? 'alert' : disabled ? 'inkDisabled' : 'inkMuted'}>
          {message}
        </Txt>
      ) : null}
    </View>
  );
}

/* ----------------------------------------------------------------- Switch */

/** On = Orange track. Off = Graphite 70 track. Disabled = Mist track. Pair with a visible label. */
export function Switch({
  value,
  onValueChange,
  disabled,
  label,
  hideLabel,
  previewState,
}: {
  value: boolean;
  onValueChange?: (next: boolean) => void;
  disabled?: boolean;
  label: string;
  /** Keep the label for screen readers only, when the row beside the switch already says it. */
  hideLabel?: boolean;
} & Preview) {
  const { c } = useTheme();
  const { handlers, focused } = useInteraction(previewState);
  const track = disabled ? c.disabled : value ? c.accent : c.inkMuted;
  const knob = disabled ? c.surface : c.onAccent;
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={value} aria-disabled={!!disabled}
      disabled={disabled}
      onPress={() => onValueChange?.(!value)}
      {...handlers}
      style={styles.switchRow}>
      <FocusRing on={focused && !disabled} radius={radius.pill} style={styles.inline}>
        <View style={[styles.track, { backgroundColor: track, alignItems: value ? 'flex-end' : 'flex-start' }]}>
          <View style={[styles.knob, { backgroundColor: knob }]} />
        </View>
      </FocusRing>
      {hideLabel ? null : <Txt color={disabled ? 'inkDisabled' : 'ink'}>{label}</Txt>}
    </Pressable>
  );
}

/* ------------------------------------------------------------------- Note */

/** Reassurance next to money or commitments. Not for errors (those live on the field). */
export function Note({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={[styles.note, { backgroundColor: c.note }]}>
      <Txt variant="caption">{children}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  inline: { alignSelf: 'flex-start' },
  // Field labels are sentence case ("Name"), not the all-caps section label.
  fieldLabel: { textTransform: 'none', letterSpacing: 0, fontSize: 14, lineHeight: 20 },
  block: { alignSelf: 'stretch' },
  fill: { width: '100%', height: '100%' },
  faded: { opacity: 0.4 },
  button: { alignItems: 'center', justifyContent: 'center' },
  buttonSized: { minHeight: 48, paddingHorizontal: space[24], paddingVertical: space[12] },
  buttonSmall: { minHeight: hitTarget, paddingHorizontal: space[8], paddingVertical: space[8] },
  back: { flexDirection: 'row', alignItems: 'center', gap: space[4], minHeight: hitTarget, minWidth: hitTarget },
  chip: {
    borderRadius: radius.pill,
    borderWidth: borderWidth.default,
    paddingHorizontal: space[12],
    minHeight: 36,
    justifyContent: 'center',
  },
  tag: {
    alignSelf: 'flex-start',
    borderRadius: radius.small,
    paddingHorizontal: space[8],
    paddingVertical: 2,
  },
  checkOff: { width: 40, height: 40, borderRadius: 20, borderWidth: borderWidth.strong },
  option: { flexDirection: 'row', alignItems: 'center', gap: space[12], borderRadius: radius.medium },
  optionText: { flex: 1, gap: 2 },
  photoOption: { width: 138, gap: space[8], borderRadius: radius.medium },
  photo: { height: 96, borderRadius: radius.small, overflow: 'hidden' },
  tile: {
    width: 168,
    height: 110,
    borderRadius: radius.medium,
    borderWidth: borderWidth.strong,
    padding: space[12],
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  tileFill: { flex: 1 },
  tilePhoto: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  tileWide: { width: '100%' },
  tileStitch: {
    position: 'absolute',
    top: 4,
    right: 4,
    bottom: 4,
    left: 4,
    borderRadius: radius.small,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  field: { gap: space[8], alignSelf: 'stretch' },
  input: { minHeight: 48, borderRadius: radius.medium, paddingVertical: space[12] },
  textarea: { minHeight: 120, textAlignVertical: 'top' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space[12], alignSelf: 'flex-start', minHeight: hitTarget },
  track: { width: 44, height: 24, borderRadius: radius.pill, padding: 3, justifyContent: 'center' },
  knob: { width: 18, height: 18, borderRadius: 9 },
  note: { borderRadius: radius.medium, paddingHorizontal: space[12], paddingVertical: space[8], alignSelf: 'flex-start' },
});
