/**
 * Hallola design tokens: the Week 8 "Carnival" style tile, as code.
 *
 * Source: Figma, Team 9 file, page "Week 8 · Build", frames
 * "Style tile · Carnival" and "Style tile · Carnival · Dark mode".
 * If a value changes in Figma, change it here in the same pull request
 * as the screens that use it. The repo is the product.
 */

/** Raw palette. Screens should use `color.light` / `color.dark`, not these directly. */
export const palette = {
  paper: '#F7F3EA',
  white: '#FFFFFF',
  graphite: '#363646',
  graphite70: '#5E5E6B',
  mist: '#D9D6CE',
  night: '#19191F',
  surfaceNight: '#24242D',
  muted: '#B9B6C6',
  outline: '#454550',
  orange: '#F4512A',
  orangePressed: '#C93A16',
  violet: '#7057E8',
  violetDeep: '#5B43D6',
  violetInk: '#B7A6FF',
  chartreuse: '#B7F531',
  sunbeam: '#FFD447',
} as const;

/**
 * What each color is for. Light and dark share the same keys.
 * Contrast notes are from the style tile.
 */
export const color = {
  light: {
    /** The ground. Every screen. */
    background: palette.paper,
    /** Cards and inputs that sit on the background. */
    surface: palette.white,
    /** Headings and body text. 10.7:1 on Paper. */
    text: palette.graphite,
    /** Secondary text and captions. 5.8:1 on Paper. */
    textSecondary: palette.graphite70,
    /** Borders and dividers. Never text. */
    border: palette.mist,
    /** What you do: primary buttons, the selected tab, the wordmark. White text on it at 18px bold only (3.5:1). */
    action: palette.orange,
    /** Pressed buttons. White on it 5.1:1. */
    actionPressed: palette.orangePressed,
    /** Links on the background. 4.6:1 on Paper. */
    link: palette.orangePressed,
    /** Characters: character pages, credits, made-it moments, design sessions. White text 5.0:1. */
    character: palette.violet,
    /** Violet text and icons on the background. 5.9:1 on Paper. */
    characterText: palette.violetDeep,
    /** Success and done. A fill only, never text. */
    success: palette.chartreuse,
    /** New, or needs attention. Sparingly. */
    attention: palette.sunbeam,
    /** Text on success and attention fills. */
    onFill: palette.graphite,
    /** Text on action and character fills. */
    onAction: palette.white,
  },
  dark: {
    /** The ground. Every screen. */
    background: palette.night,
    /** Cards and inputs that sit on the background. */
    surface: palette.surfaceNight,
    /** Headings and body text. 15.8:1 on Night. */
    text: palette.paper,
    /** Secondary text and captions. 8.8:1 on Night. */
    textSecondary: palette.muted,
    /** Borders and dividers. Never text. */
    border: palette.outline,
    action: palette.orange,
    actionPressed: palette.orangePressed,
    /**
     * The tile says "links use light orange" in dark mode but gives no hex.
     * Placeholder until Figma names one: Hallola Orange.
     */
    link: palette.orange,
    character: palette.violet,
    /** Violet text and icons on the background. 8.3:1 on Night. */
    characterText: palette.violetInk,
    success: palette.chartreuse,
    attention: palette.sunbeam,
    onFill: palette.graphite,
    onAction: palette.white,
  },
} as const;

export type ColorScheme = keyof typeof color;
export type ColorToken = keyof typeof color.light;

/**
 * Font families. Fasthand is for the wordmark and celebratory moments only.
 * Prices, forms, buttons and anything someone signs or pays use DM Sans.
 * The fonts still need to be loaded (expo-font) before these names resolve.
 */
export const font = {
  wordmark: 'Fasthand',
  display: 'Sora',
  text: 'DM Sans',
} as const;

/** Type scale: size / line height in px, as named in the style tile. */
export const type = {
  heading1: { fontFamily: font.display, fontWeight: '700', fontSize: 32, lineHeight: 38 },
  heading2: { fontFamily: font.display, fontWeight: '600', fontSize: 24, lineHeight: 30 },
  heading3: { fontFamily: font.text, fontWeight: '600', fontSize: 18, lineHeight: 24 },
  body: { fontFamily: font.text, fontWeight: '400', fontSize: 16, lineHeight: 24 },
  small: { fontFamily: font.text, fontWeight: '400', fontSize: 14, lineHeight: 20 },
  /** Uppercase labels, e.g. "PRICE BANDS". Tracked 8%. */
  label: {
    fontFamily: font.text,
    fontWeight: '600',
    fontSize: 12,
    letterSpacing: 12 * 0.08,
    textTransform: 'uppercase',
  },
} as const;

/** Spacing scale in px. */
export const space = {
  4: 4,
  8: 8,
  12: 12,
  16: 16,
  24: 24,
  32: 32,
  48: 48,
} as const;

/** Left and right margin on every screen. */
export const screenMargin = 20;

export const radius = {
  /** Tags. */
  tag: 6,
  /** Buttons and inputs. */
  control: 10,
  /** Cards. */
  card: 14,
  /** Chips: fully round. */
  pill: 999,
} as const;
