import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image as PhotoImage } from 'expo-image';
import Svg, { Path } from 'react-native-svg';

import { Check, Chip, Tag, type TagKind } from '@/components/ds/controls';
import { ChevronRight } from '@/components/ds/icons';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, space, shadow } from '@/constants/tokens';
import { people, type Person, type PersonId } from '@/data/hallola';

import { PaperStrip } from './paper-strip';
import { STUDIO_LOGOS } from './studio-logos';

/**
 * For buttons whose screen isn't built yet: says so plainly instead of doing nothing.
 * Remove the call when the real screen lands.
 */
export function notYet(what: string) {
  const msg = `${what} isn't built yet.`;
  if (Platform.OS === 'web') window.alert(msg);
  else Alert.alert('Coming soon', msg);
}

/* ----------------------------------------------------------------- Avatar */

/** A person's photo, or their initials on a soft disc. */
export function Avatar({ person, name, size = 44, uri }: { person?: PersonId; name?: string; size?: number; /** A photo from the phone, such as a fit model's. */ uri?: string }) {
  const { c } = useTheme();
  const p: Person | undefined = person ? people[person] : undefined;
  const label = p?.name ?? name ?? '';
  const initials = label
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const box = { width: size, height: size, borderRadius: size / 2 };
  const Logo = person ? STUDIO_LOGOS[person] : undefined;
  if (Logo) return <Logo size={size} />;
  if (p?.photo || uri) {
    return (
      <View style={[box, styles.avatarPhoto, { backgroundColor: c.surface, borderColor: c.border }]}>
        <Image source={uri ? { uri } : p?.photo} style={styles.fill} accessibilityLabel={label} resizeMode="cover" />
      </View>
    );
  }
  return (
    <View
      style={[box, styles.avatar, { backgroundColor: c.subtle, borderColor: c.border }]}
      accessibilityLabel={label}>
      {/*
        Plain Text with no fixed line height: a line height on DM Sans crops the tops of
        capitals on iPhone. The small nudge down centers capitals, which sit high in DM Sans.
      */}
      <Text
        allowFontScaling={false}
        style={{ fontFamily: font.textSemiBold, fontSize: Math.max(11, size * 0.3), color: c.ink, marginTop: Math.round(size * 0.04) }}>
        {initials}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------ Typography */

/** Small label above a group of fields: "Handover", "Pay with", "Who is it for?". */
export function FieldLabel({ children, quiet }: { children: ReactNode; /** Small and muted, so the fields lead (posting forms). */ quiet?: boolean }) {
  return (
    <Txt variant="caption" color={quiet ? 'inkMuted' : 'ink'} style={[styles.fieldLabel, quiet && styles.fieldLabelQuiet]}>
      {children}
    </Txt>
  );
}

/** Quiet heading for a run of cards: "Commissions open", "From makers' collections". */
export function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHead}>
      <Txt color="inkMuted" accessibilityRole="header">
        {title}
      </Txt>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <Txt>{action}</Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Inline text link. Orange Pressed by default; `ink` for the quieter underlined links. */
export function TextLink({
  label,
  onPress,
  href,
  tone = 'accentPressed',
  underline = true,
  center,
}: {
  label: string;
  onPress?: () => void;
  href?: Href;
  tone?: 'accentPressed' | 'ink' | 'inkMuted' | 'alert';
  underline?: boolean;
  center?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress ?? (href ? () => router.push(href) : undefined)}
      hitSlop={10}
      style={center ? styles.center : undefined}>
      <Txt variant="bodyStrong" color={tone} style={underline ? styles.underline : undefined}>
        {label}
      </Txt>
    </Pressable>
  );
}

/* ---------------------------------------------------------- Choosing */

/** Switch between views: Commissioning / Making / Swaps, List / Map. Figma Segmented/2 and /3. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const { c } = useTheme();
  return (
    <View style={[styles.segmented, { backgroundColor: c.surface }]} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            aria-selected={on}
            onPress={() => onChange(o.value)}
            style={[styles.segment, on && { backgroundColor: c.background }]}>
            <Txt variant="caption" numberOfLines={1} style={{ fontFamily: font.textMedium, color: on ? c.ink : c.inkMuted }}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A wrapping row of chips. Single choice by default; `multi` for pick-any. */
export function ChipChoice({
  options,
  value,
  onChange,
  multi,
}: {
  options: string[];
  value: string | string[] | null;
  onChange: (v: string) => void;
  multi?: boolean;
}) {
  const isOn = (o: string) => (multi ? (value as string[]).includes(o) : value === o);
  return (
    <View style={styles.wrapRow}>
      {options.map((o) => (
        <Chip key={o} label={o} selected={isOn(o)} onPress={() => onChange(o)} />
      ))}
    </View>
  );
}

/** Toggle helper for multi-select chip groups. */
export function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

/** A filter chip with a ▾ that opens a picker. Shows how many are picked. */
export function FilterChip({ label, count, onPress }: { label: string; count?: number; onPress: () => void }) {
  return <Chip label={`${label}${count ? ` · ${count}` : ''} ▾`} selected={!!count} onPress={onPress} />;
}

/** A row with a square checkbox, for multi-pick lists in sheets and menus. */
export function CheckRow({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" aria-checked={checked} onPress={onPress} style={styles.checkRow}>
      <Txt style={styles.flex}>{label}</Txt>
      <View
        style={[
          styles.box,
          { borderColor: checked ? c.selected : c.ink, backgroundColor: checked ? c.selected : 'transparent' },
        ]}>
        {checked ? (
          <Svg width={14} height={14} viewBox="0 0 14 14">
            <Path d="M3 7.5 6 10l5-6" stroke={c.onAccent} strokeWidth={2} fill="none" strokeLinecap="round" />
          </Svg>
        ) : null}
      </View>
    </Pressable>
  );
}

/**
 * Figma "Check row": the round check and its label, for "pick any that apply" lists
 * (report reasons). The whole row is the tap target; keyboard focus rings the check.
 */
export function CheckOption({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  const { handlers, focused } = useInteraction();
  return (
    <Pressable
      accessibilityRole="checkbox"
      aria-checked={checked}
      accessibilityLabel={label}
      onPress={onPress}
      {...handlers}
      style={styles.checkOption}>
      <Check on={checked} focused={focused} />
      <Txt style={styles.flex}>{label}</Txt>
    </Pressable>
  );
}

/** An outlined box of Check rows under a small label: "What's wrong?". Pick any. */
export function CheckGroup({ title, options, value, onChange }: { title: string; options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <Panel tone="outline" style={styles.infoBox}>
      <Txt variant="label" color="inkMuted" style={styles.labelPlain}>
        {title}
      </Txt>
      {options.map((o) => (
        <CheckOption key={o} label={o} checked={value.includes(o)} onPress={() => onChange(toggle(value, o))} />
      ))}
    </Panel>
  );
}

/* ------------------------------------------------------------ Surfaces */

/** A plain outlined card on surface. `outline` drops the fill: a box of notes on the page background. */
export function Panel({ children, style, tone }: { children: ReactNode; style?: StyleProp<ViewStyle>; tone?: 'note' | 'surface' | 'outline' }) {
  const { c } = useTheme();
  return (
    <View
      style={[
        styles.panel,
        tone === 'note'
          ? { backgroundColor: c.note, borderColor: c.note }
          : tone === 'outline'
            ? { backgroundColor: 'transparent', borderColor: c.border }
            : { backgroundColor: c.surface, borderColor: c.border },
        style,
      ]}>
      {children}
    </View>
  );
}

/** An outlined box of short notes under a small label: "Safety basics", a guideline, "What happens next". */
export function InfoBox({ title, lines }: { title: string; lines: string[] }) {
  return (
    <Panel tone="outline" style={styles.infoBox}>
      <Txt variant="label" color="inkMuted" style={styles.labelPlain}>
        {title}
      </Txt>
      {lines.map((line) => (
        <Txt key={line} variant="caption" color="inkMuted">
          {line}
        </Txt>
      ))}
    </Panel>
  );
}

/** "Needs attention" banner with an avatar and one action: a quote waiting, an offer to answer. */
export function Banner({
  person,
  title,
  body,
  action,
  onPress,
}: {
  person?: PersonId;
  title: string;
  body?: string;
  action?: string;
  onPress?: () => void;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, body, action].filter(Boolean).join('. ')}
      onPress={onPress}
      style={[styles.banner, { backgroundColor: c.note, borderColor: c.attention }]}>
      {person ? <Avatar person={person} size={36} /> : null}
      <View style={styles.flex}>
        <Txt variant="caption" style={{ fontFamily: font.textSemiBold }}>
          {title}
        </Txt>
        {body ? (
          <Txt variant="caption" color="inkMuted">
            {body}
          </Txt>
        ) : null}
      </View>
      {action ? (
        <Txt variant="caption" color="accentPressed" style={{ fontFamily: font.textSemiBold }}>
          {action} ›
        </Txt>
      ) : null}
    </Pressable>
  );
}

/** The big orange invitation: "Commission or collaborate". */
export function CtaCard({ title, body, onPress }: { title: string; body: string; onPress: () => void }) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}`}
      onPress={onPress}
      {...handlers}
      style={[styles.cta, { backgroundColor: state === 'pressed' ? c.accentPressed : c.accent }]}>
      <View style={styles.flex}>
        <Txt variant="headingSmall" style={{ color: c.onAccent }}>
          {title}
        </Txt>
        <Txt variant="caption" style={{ color: c.onAccent }}>
          {body}
        </Txt>
      </View>
      <ChevronRight color={c.onAccent} />
    </Pressable>
  );
}

/** A tappable card with a title, a line of detail and a chevron. Used for "what next" choices. */
export function ChoiceCard({
  title,
  body,
  onPress,
  trailing,
  disabled,
  stitched,
  paper,
  tilt = 0,
  children,
}: {
  title: string;
  body?: string;
  onPress?: () => void;
  trailing?: ReactNode;
  disabled?: boolean;
  /** A fabric patch: a sewn line just inside the edge and a soft shadow. */
  stitched?: boolean;
  /**
   * A strip of paper cut with scissors (P1): sharp, slightly uneven corners and a soft shadow, no
   * stitches (you don't sew paper). The number picks the cut, so neighbors aren't cut alike.
   */
  paper?: boolean | number;
  /** Degrees off straight, for cards laid on the board by hand. */
  tilt?: number;
  /** Extras drawn over the card, such as a sewing pin. */
  children?: ReactNode;
}) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={body ? `${title}. ${body}` : title}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={onPress}
      {...handlers}
      style={[
        styles.choice,
        {
          backgroundColor: state === 'pressed' ? c.subtle : c.surface,
          borderColor: state === 'hover' ? c.inkMuted : c.border,
        },
        stitched && styles.stitchedCard,
        paper !== undefined && paper !== false && styles.paperCard,
        tilt ? { transform: [{ rotate: `${tilt}deg` }] } : null,
      ]}>
      {paper !== undefined && paper !== false ? <PaperStrip cut={typeof paper === 'number' ? paper : 0} pressed={state === 'pressed'} /> : null}
      {stitched ? <View pointerEvents="none" style={[styles.stitch, { borderColor: c.inkMuted }]} /> : null}
      <View style={styles.flex}>
        <Txt variant="bodyStrong" color={disabled ? 'inkDisabled' : 'ink'}>
          {title}
        </Txt>
        {body ? (
          <Txt variant="caption" color={disabled ? 'inkDisabled' : 'inkMuted'}>
            {body}
          </Txt>
        ) : null}
      </View>
      {trailing ?? <ChevronRight color={c.inkMuted} />}
      {children}
    </Pressable>
  );
}

/** A list row without a card: label, optional value, chevron, divider below. Settings and account. */
export function ListRow({
  label,
  value,
  onPress,
  href,
  danger,
  trailing,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  href?: Href;
  danger?: boolean;
  trailing?: ReactNode;
}) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  const press = onPress ?? (href ? () => router.push(href) : undefined);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={press}
      {...handlers}
      style={[styles.listRow, { borderBottomColor: c.border }, state === 'pressed' && { backgroundColor: c.subtle }]}>
      <Txt color={danger ? 'alert' : 'ink'} style={styles.flex}>
        {label}
      </Txt>
      {value ? (
        <Txt variant="caption" color="inkMuted">
          {value}
        </Txt>
      ) : null}
      {trailing ?? (press ? <ChevronRight color={c.inkMuted} size={16} /> : null)}
    </Pressable>
  );
}

/** Label / value lines, with an optional strong total. Prices, quotes, request details. */
export function Receipt({
  rows,
  boxed = true,
}: {
  rows: { label: string; value: string; strong?: boolean; muted?: boolean }[];
  boxed?: boolean;
}) {
  const { c } = useTheme();
  return (
    <View style={[boxed && styles.panel, boxed && { backgroundColor: c.surface, borderColor: c.border }, styles.receipt]}>
      {rows.map((r) => (
        <View key={r.label} style={styles.receiptRow}>
          <Txt
            variant={r.strong ? 'bodyStrong' : 'caption'}
            color={r.muted ? 'inkMuted' : r.strong ? 'ink' : 'inkMuted'}
            style={styles.flex}>
            {r.label}
          </Txt>
          <Txt variant={r.strong ? 'bodyStrong' : 'caption'} color={r.muted ? 'inkMuted' : 'ink'} style={{ fontFamily: font.textSemiBold }}>
            {r.value}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/** Looks like an input; opens a picker. "Mia · Measured Oct 12 ▾". */
export function SelectField({
  value,
  detail,
  person,
  photo,
  onPress,
  placeholder,
  arrow = true,
}: {
  value?: string;
  detail?: string;
  person?: PersonId | string;
  /** A photo from the phone to show instead of initials. */
  photo?: string;
  onPress: () => void;
  placeholder?: string;
  /** The ▾. Off for fields that open something other than a list, like a calendar. */
  arrow?: boolean;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${value}${detail ? `, ${detail}` : ''}. Change` : placeholder}
      onPress={onPress}
      style={[styles.select, { backgroundColor: c.surface, borderColor: c.border }]}>
      {person ? <Avatar name={person in people ? undefined : person} person={person in people ? (person as PersonId) : undefined} uri={photo} size={36} /> : null}
      <View style={styles.flex}>
        <Txt variant={detail ? 'bodyStrong' : 'body'} color={value ? 'ink' : 'inkMuted'}>
          {value ?? placeholder}
        </Txt>
        {detail ? (
          <Txt variant="caption" color="inkMuted">
            {detail}
          </Txt>
        ) : null}
      </View>
      {arrow ? <Txt variant="caption">▾</Txt> : null}
    </Pressable>
  );
}

/** Dashed outline button for optional extras: "+ Attach a look board". */
export function DashedButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.dashed, { borderColor: c.ink }]}>
      <Txt variant="bodyStrong">{label}</Txt>
    </Pressable>
  );
}

/* ------------------------------------------------------------- Pictures */

/**
 * A picture, or a labeled placeholder where the real photo will go. Placeholders say what
 * belongs there ("Fabric", "Armor"), as in the Figma file.
 */
/**
 * The photo's own width ÷ height, for bundled photos (require). Undefined for photos from the phone
 * that don't say their size.
 */
export function photoRatio(image?: ImageSourcePropType) {
  if (!image) return undefined;
  // Native knows each bundled photo's size; on web there's no resolveAssetSource, but the
  // bundled photo itself usually carries its width and height.
  const src = (typeof Image.resolveAssetSource === 'function' ? Image.resolveAssetSource(image as never) : image) as
    | { width?: number; height?: number }
    | undefined;
  return src?.width && src?.height ? src.width / src.height : undefined;
}

/**
 * A photo, or a labeled placeholder where the photo belongs.
 *
 * `fit` sizes the box to the photo's own shape, kept between two ratios (width ÷ height), so a
 * feed shows each photo whole or nearly whole instead of slicing every one to the same strip.
 * The feed uses 4:5 (0.8, tall) to 1.91:1 (wide), the same limits as most photo feeds.
 * When a photo has to be trimmed, it keeps its top: in costume photos that's where faces are.
 */
export function Thumb({
  label,
  image,
  size,
  height,
  fit,
  dashed,
  style,
}: {
  label?: string;
  image?: ImageSourcePropType;
  size?: number;
  height?: number;
  fit?: { min: number; max: number };
  dashed?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const ratio = fit ? photoRatio(image) : undefined;
  const dims = size
    ? { width: size, height: size }
    : fit && ratio
      ? { width: '100%' as const, aspectRatio: Math.min(fit.max, Math.max(fit.min, ratio)) }
      : { height: height ?? 180 };
  return (
    <View
      style={[
        styles.thumb,
        dims,
        { backgroundColor: c.subtle },
        dashed && { borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.ink },
        style,
      ]}
      accessibilityLabel={image ? label : undefined}>
      {image ? (
        <PhotoImage source={image as never} style={styles.fill} contentFit="cover" contentPosition="top" transition={0} />
      ) : label ? (
        <Txt variant="caption" color="inkMuted" style={styles.centerText}>
          {label}
        </Txt>
      ) : null}
    </View>
  );
}

/* --------------------------------------------------------------- Cards */

/** A listing in a list: picture, tag, title, who and where, the key fact, and the price. */
export function ListingRow({
  image,
  imageLabel,
  tag,
  tagKind = 'forSale',
  title,
  meta,
  fact,
  price,
  href,
}: {
  image?: ImageSourcePropType;
  imageLabel?: string;
  tag?: string;
  tagKind?: TagKind;
  title: string;
  meta: string;
  fact?: string;
  price?: string;
  href?: Href;
}) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[tag, title, meta, fact, price].filter(Boolean).join('. ')}
      onPress={href ? () => router.push(href) : undefined}
      {...handlers}
      style={[
        styles.listing,
        {
          backgroundColor: state === 'pressed' ? c.subtle : c.background,
          borderColor: state === 'hover' ? c.inkMuted : c.border,
        },
      ]}>
      <Thumb image={image} label={imageLabel} size={72} />
      <View style={[styles.flex, styles.listingText]}>
        {tag ? <Tag kind={tagKind} label={tag} /> : null}
        <Txt variant="caption" style={styles.medium}>
          {title}
        </Txt>
        <Txt variant="caption" color="inkMuted">
          {meta}
        </Txt>
        {fact ? (
          <Txt variant="caption" style={styles.medium}>
            {fact}
          </Txt>
        ) : null}
        {price ? <Txt variant="bodyStrong">{price}</Txt> : null}
      </View>
    </Pressable>
  );
}

/** Who posted it: avatar, name, and a line of detail. */
export function Byline({
  person,
  detail,
  size = 44,
  prefix,
  onPress,
}: {
  person: PersonId;
  detail?: string;
  size?: number;
  prefix?: string;
  onPress?: () => void;
}) {
  const p = people[person];
  return (
    <Pressable
      accessibilityRole={onPress ? 'link' : undefined}
      onPress={onPress}
      disabled={!onPress}
      style={styles.byline}>
      <Avatar person={person} size={size} />
      <View style={styles.flex}>
        <Txt variant="bodyStrong">{prefix ? `${prefix} ${p.name}` : p.name}</Txt>
        <Txt variant="caption" color="inkMuted">
          {detail ?? p.about}
        </Txt>
      </View>
    </Pressable>
  );
}

/* ------------------------------------------------------------- Messages */

/** One chat message. Theirs on surface, yours on ink. */
/**
 * A chat bubble. `image` adds a picture above the text; `imageLabel` says what it shows, for screen readers.
 * `images` is a set of pictures sent together, in a grid of squares. With no text, pictures stand on their own
 * without a bubble, the way a text thread shows photos.
 */
export function Bubble({
  mine,
  text,
  from,
  image,
  imageLabel,
  images,
  onLongPress,
}: {
  mine?: boolean;
  text: string;
  from?: string;
  image?: ImageSourcePropType;
  imageLabel?: string;
  images?: { image: ImageSourcePropType; label: string }[];
  /** Press and hold the bubble (your own messages: delete it). */
  onLongPress?: () => void;
}) {
  const { c } = useTheme();
  const side = { alignSelf: mine ? 'flex-end' : 'flex-start' } as const;
  // Held, the bubble is a button that opens its options; otherwise it's plain.
  const Root = onLongPress ? Pressable : View;
  const hold = onLongPress ? { onLongPress, delayLongPress: 400, accessibilityRole: 'button' as const, accessibilityHint: 'Press and hold for options, like deleting it' } : {};
  const grid = images?.length ? (
    <View style={styles.bubbleGrid}>
      {images.map((p, i) => (
        <PhotoImage key={i} source={p.image as never} style={styles.bubbleGridImage} contentFit="cover" accessibilityLabel={p.label} accessible />
      ))}
    </View>
  ) : null;
  if (!text && !from) {
    return (
      <Root {...hold} style={[styles.bubblePhotos, side]}>
        {image ? (
          <PhotoImage
            source={image as never}
            style={[styles.bubblePhoto, { aspectRatio: photoRatio(image) ?? 0.75 }]}
            contentFit="cover"
            accessibilityLabel={imageLabel}
            accessible={!!imageLabel}
          />
        ) : null}
        {grid}
      </Root>
    );
  }
  return (
    <Root {...hold} style={[styles.bubble, side, { backgroundColor: mine ? c.ink : c.surface }]}>
      {from ? (
        <Txt variant="caption" style={{ fontFamily: font.textSemiBold, color: mine ? c.onInk : c.ink }}>
          {from}
        </Txt>
      ) : null}
      {image ? (
        <PhotoImage source={image as never} style={styles.bubbleImage} contentFit="cover" accessibilityLabel={imageLabel} accessible={!!imageLabel} />
      ) : null}
      {text ? <Txt style={{ color: mine ? c.onInk : c.ink }}>{text}</Txt> : null}
      {grid}
    </Root>
  );
}

/**
 * A white card with a dashed Violet seam just inside the edge, for celebrations on satin
 * (Figma B2 · Order placed, C3 · Request sent).
 */
export function StitchedCard({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={[styles.stitched, { backgroundColor: c.surface }]}>
      <View pointerEvents="none" style={[styles.stitchedSeam, { borderColor: c.selected }]} />
      {children}
    </View>
  );
}

/** A quote in someone's own words, on the cream note fill. */
export function Quote({ text }: { text: string }) {
  return (
    <Panel tone="note">
      <Txt>{`"${text}"`}</Txt>
    </Panel>
  );
}

/* --------------------------------------------------------------- Progress */

export type StepState = 'done' | 'current' | 'todo';

/** Where a commission or order is: each step, when it happened, the current one in bold. */
export function Steps({ steps }: { steps: { label: string; date?: string; state: StepState }[] }) {
  const { c } = useTheme();
  return (
    <View style={styles.steps}>
      {steps.map((s) => (
        <View key={s.label} style={styles.step} accessibilityLabel={`${s.label}${s.date ? `, ${s.date}` : ''}${s.state === 'todo' ? ', not yet' : ''}`}>
          <View
            style={[
              styles.dot,
              s.state === 'todo'
                ? { backgroundColor: c.subtle, borderColor: c.subtle }
                : s.state === 'done'
                  ? { backgroundColor: c.success, borderColor: c.ink }
                  : { backgroundColor: 'transparent', borderColor: c.ink },
            ]}
          />
          <Txt
            variant={s.state === 'current' ? 'bodyStrong' : 'caption'}
            color={s.state === 'todo' ? 'inkDisabled' : 'ink'}
            style={styles.flex}>
            {s.label}
          </Txt>
          {s.date ? (
            <Txt variant="caption" color="inkMuted">
              {s.date}
            </Txt>
          ) : null}
        </View>
      ))}
    </View>
  );
}

/** A big, calm confirmation: what happened and what happens next. */
export function Done({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={styles.done}>
      <View style={[styles.doneMark, { backgroundColor: c.success }]}>
        <Svg width={36} height={36} viewBox="0 0 36 36">
          <Path d="M9 19l6 6 12-14" stroke={c.onStatus} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>
      <Txt variant="heading" accessibilityRole="header" style={styles.centerText}>
        {title}
      </Txt>
      <Txt color="inkMuted" style={styles.centerText}>
        {body}
      </Txt>
      {children}
    </View>
  );
}

/* ---------------------------------------------------------------- Counter */

/** − 3 + : a small counter with 44 pt buttons. */
export function Stepper({
  value,
  onChange,
  min,
  max,
  label,
  compact,
}: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  label: string;
  /** One small pill ("− 3 +") for a settings row, instead of two boxed buttons. */
  compact?: boolean;
}) {
  const { c } = useTheme();
  const btn = (txt: string, next: number, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${txt === '+' ? 'More' : 'Fewer'} ${label.toLowerCase()}`}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={() => onChange(next)}
      hitSlop={compact ? 6 : undefined}
      style={[compact ? styles.stepBtnCompact : styles.stepBtn, !compact && { borderColor: c.border, backgroundColor: c.surface }, { opacity: disabled ? 0.4 : 1 }]}>
      <Txt variant={compact ? 'bodyStrong' : 'headingSmall'}>{txt}</Txt>
    </Pressable>
  );
  return (
    <View style={[styles.stepper, compact && [styles.stepperCompact, { backgroundColor: c.subtle }]]} accessibilityLabel={`${label}: ${value}`}>
      {btn('−', value - 1, value <= min)}
      <Txt variant={compact ? 'bodyStrong' : 'headingSmall'} style={compact ? styles.stepValueCompact : styles.stepValue}>
        {value}
      </Txt>
      {btn('+', value + 1, value >= max)}
    </View>
  );
}

const styles = StyleSheet.create({
  stitched: { marginTop: space[8], borderRadius: 16, padding: space[24], gap: space[16], overflow: 'hidden' },
  stitchedSeam: { position: 'absolute', top: 6, left: 6, right: 6, bottom: 6, borderWidth: 1.2, borderStyle: 'dashed', borderRadius: 8 },
  flex: { flex: 1 },
  fill: { width: '100%', height: '100%' },
  center: { alignSelf: 'center' },
  centerText: { textAlign: 'center' },
  underline: { textDecorationLine: 'underline' },
  avatar: { alignItems: 'center', justifyContent: 'center', borderWidth: borderWidth.default },
  avatarPhoto: { overflow: 'hidden', borderWidth: borderWidth.default },
  fieldLabel: { fontFamily: font.textSemiBold, marginBottom: -space[8] },
  fieldLabelQuiet: { fontSize: 12, lineHeight: 16 },
  stepperCompact: { gap: 0, borderRadius: 999, paddingHorizontal: space[4], height: 40 },
  stepBtnCompact: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center' },
  stepValueCompact: { minWidth: 20, textAlign: 'center' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  segmented: { flexDirection: 'row', borderRadius: radius.medium, padding: 4, gap: 4 },
  segment: { flexGrow: 1, minHeight: 36, paddingHorizontal: space[12], borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  medium: { fontFamily: font.textMedium },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: space[12], minHeight: 44 },
  // The focus ring on the check is the indicator, so the browser's own outline is off.
  checkOption: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, outlineStyle: 'solid', outlineWidth: 0 },
  box: { width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  panel: { borderRadius: radius.large, borderWidth: borderWidth.default, padding: space[16], gap: space[8] },
  infoBox: { borderRadius: 12, gap: 6 },
  // These box titles are sentence case in Figma, unlike the all-caps section label.
  labelPlain: { textTransform: 'none', letterSpacing: 0 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    padding: space[12],
    borderRadius: radius.large,
    borderWidth: 1.5,
  },
  cta: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[16], borderRadius: radius.large },
  stitchedCard: { boxShadow: `0 2px 6px ${shadow.button}` },
  // The strip draws its own cut edge and shadow, so the card itself is see-through and square.
  paperCard: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0 },
  stitch: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderWidth: 1.25, borderStyle: 'dashed', borderRadius: radius.medium },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    padding: space[16],
    borderRadius: radius.large,
    borderWidth: borderWidth.default,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[8],
    minHeight: 53,
    borderBottomWidth: borderWidth.default,
  },
  receipt: { gap: space[8] },
  receiptRow: { flexDirection: 'row', alignItems: 'baseline', gap: space[12] },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    padding: space[12],
    borderRadius: radius.medium,
    borderWidth: borderWidth.default,
    minHeight: 48,
  },
  dashed: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.medium,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: { borderRadius: radius.medium, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', padding: 4 },
  listing: {
    flexDirection: 'row',
    gap: space[12],
    padding: space[12],
    borderRadius: radius.large,
    borderWidth: borderWidth.default,
  },
  listingText: { gap: space[4], alignItems: 'flex-start' },
  byline: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  bubble: { maxWidth: '85%', borderRadius: radius.large, paddingHorizontal: space[12], paddingVertical: space[8], gap: 2 },
  bubbleImage: { width: 220, maxWidth: '100%', aspectRatio: 0.9, borderRadius: radius.medium, marginVertical: space[4] },
  bubbleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[4], width: 224, maxWidth: '100%', marginVertical: space[4] },
  bubbleGridImage: { width: 110, height: 110, borderRadius: radius.medium },
  bubblePhotos: { maxWidth: '85%', gap: space[4] },
  bubblePhoto: { width: 240, maxWidth: '100%', borderRadius: radius.large },
  steps: { gap: space[8] },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[12], minHeight: 24 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  done: { alignItems: 'center', gap: space[12], paddingVertical: space[32] },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  stepBtn: { width: 44, height: 44, borderRadius: radius.medium, borderWidth: borderWidth.default, alignItems: 'center', justifyContent: 'center' },
  stepValue: { minWidth: 24, textAlign: 'center' },
  doneMark: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
});
