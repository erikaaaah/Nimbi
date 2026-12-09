/**
 * Hallola design tokens: the Carnival design system, as code.
 *
 * Source: Figma, Team 9 file, page "Week 8 Build Clean Up", frames
 * "Foundations · Hallola" (light) and "State matrix · Dark · 02" (dark).
 * Names follow the Figma variables (--color-ink-muted → inkMuted).
 * If a value changes in Figma, change it here in the same pull request
 * as the screens that use it. The repo is the product.
 */

/** Raw palette. Screens use `color.light` / `color.dark` (via useTheme), not these directly. */
export const palette = {
  paper: '#F7F3EA',
  white: '#FFFFFF',
  graphite: '#363646',
  graphite70: '#5E5E6B',
  linen: '#EDE8DC',
  stone: '#9A978F',
  mist: '#D9D6CE',
  night: '#19191F',
  surfaceNight: '#24242D',
  subtleNight: '#2F2F3A',
  muted: '#B9B6C6',
  stoneNight: '#6E6B78',
  outline: '#454550',
  disabledNight: '#4A4A58',
  orange: '#F4512A',
  orangeHover: '#E04620',
  orangePressed: '#C93A16',
  orangeHoverNight: '#FF6A45',
  orangeLight: '#FF8868',
  violet: '#7057E8',
  violetDeep: '#5B43D6',
  violetTint: '#ECE8FD',
  violetBright: '#8F7BF0',
  violetInk: '#B7A6FF',
  violetTintNight: '#2C2547',
  alert: '#C41E4A',
  alertNight: '#FF6B8A',
  chartreuse: '#B7F531',
  sunbeam: '#FFD447',
  /** The edge of a filled rating star. */
  sunbeamEdge: '#C99A00',
  cream: '#FFF6CC',
  creamNight: '#3A3324',
} as const;

/** What each color is for. Light and dark share the same keys. */
export const color = {
  light: {
    /** The ground. Every screen. */
    background: palette.paper,
    /** Cards, inputs and bars that sit on the background. */
    surface: palette.white,
    /** Quiet fills: hover and pressed tints. */
    subtle: palette.linen,
    /** Headings and body text. 10.7:1 on Paper. */
    ink: palette.graphite,
    /** Secondary text, captions, idle icons. 5.8:1 on Paper. */
    inkMuted: palette.graphite70,
    /** Text on disabled controls. */
    inkDisabled: palette.stone,
    /** Borders and dividers. Never text. */
    border: palette.mist,
    /** Strong outlines (secondary button, hovered prototype cards). */
    borderStrong: palette.graphite,
    /** What you do: primary buttons, the selected tab icon, switches. */
    accent: palette.orange,
    accentHover: palette.orangeHover,
    /** Pressed primary, links, selected words: Orange is too light for small text. 4.6:1 on Paper. */
    accentPressed: palette.orangePressed,
    /** Text and icons on accent and violet fills. */
    onAccent: palette.white,
    /**
     * Text on an ink fill (selected chip, pressed secondary, Commission tag).
     * Not a Figma variable: Figma uses on-accent, which is white on cream in dark mode.
     */
    onInk: palette.paper,
    /** Errors on fields. */
    alert: palette.alert,
    /** Success and done. A fill only, never text. */
    success: palette.chartreuse,
    /** New, or needs attention. The assistant's colour. Sparingly. */
    attention: palette.sunbeam,
    /** Reassurance next to money and commitments. */
    note: palette.cream,
    /** Selection and focus: Project cards, stitching, the focus ring. */
    selected: palette.violet,
    /** Violet text and icons. */
    selectedInk: palette.violetDeep,
    /** Violet wash behind project art. */
    selectedTint: palette.violetTint,
    /** Disabled fills and tracks. */
    disabled: palette.mist,
    /** Text on success and attention fills (always Graphite). */
    onStatus: palette.graphite,
    /** The Orange Pressed edge under raised buttons (Hallola/Raised). Same in both modes. */
    raisedEdge: palette.orangePressed,
    /** Cross-stitch on the sewn button. */
    stitch: palette.cream,
    /** A filled rating star and its edge. Same in both modes. */
    star: palette.sunbeam,
    starEdge: palette.sunbeamEdge,
  },
  dark: {
    background: palette.night,
    surface: palette.surfaceNight,
    subtle: palette.subtleNight,
    /** 15.8:1 on Night. */
    ink: palette.paper,
    /** 8.8:1 on Night. */
    inkMuted: palette.muted,
    inkDisabled: palette.stoneNight,
    border: palette.outline,
    borderStrong: palette.paper,
    accent: palette.orange,
    accentHover: palette.orangeHoverNight,
    /** Light orange: links and selected words on Night. */
    accentPressed: palette.orangeLight,
    onAccent: palette.white,
    onInk: palette.night,
    alert: palette.alertNight,
    success: palette.chartreuse,
    attention: palette.sunbeam,
    note: palette.creamNight,
    selected: palette.violetBright,
    selectedInk: palette.violetInk,
    selectedTint: palette.violetTintNight,
    disabled: palette.disabledNight,
    onStatus: palette.graphite,
    raisedEdge: palette.orangePressed,
    stitch: palette.cream,
    /** A filled rating star and its edge. Same in both modes. */
    star: palette.sunbeam,
    starEdge: palette.sunbeamEdge,
  },
} as const;

export type ColorScheme = keyof typeof color;
export type ColorToken = keyof typeof color.light;
export type Colors = { [K in ColorToken]: string };

/**
 * Font families, as registered by useFonts in the root layout. One family per weight,
 * so the face is right on iPhone, Android and the web.
 * Fasthand is for the wordmark and celebrations only. Prices, forms, buttons and
 * anything someone signs or pays use DM Sans.
 */
export const font = {
  wordmark: 'Fasthand_400Regular',
  displayBold: 'Sora_700Bold',
  displaySemiBold: 'Sora_600SemiBold',
  text: 'DMSans_400Regular',
  textSemiBold: 'DMSans_600SemiBold',
  textBold: 'DMSans_700Bold',
  /** Hallola/Caption medium: segmented controls, list labels. */
  textMedium: 'DMSans_500Medium',
} as const;

/** Type scale (Figma text styles Hallola/…): size / line height in px. */
export const type = {
  /** Hallola/Display. Sora Bold 32/38. */
  display: { fontFamily: font.displayBold, fontSize: 32, lineHeight: 38 },
  /** Hallola/Heading. Sora SemiBold 24/30. */
  heading: { fontFamily: font.displaySemiBold, fontSize: 24, lineHeight: 30 },
  /** Hallola/Heading small. DM Sans SemiBold 18/24. */
  headingSmall: { fontFamily: font.textSemiBold, fontSize: 18, lineHeight: 24 },
  /** Hallola/Body. DM Sans 16/24. */
  body: { fontFamily: font.text, fontSize: 16, lineHeight: 24 },
  /** Hallola/Body strong. DM Sans SemiBold 16/24. */
  bodyStrong: { fontFamily: font.textSemiBold, fontSize: 16, lineHeight: 24 },
  /** Hallola/Caption. DM Sans 14/20. */
  caption: { fontFamily: font.text, fontSize: 14, lineHeight: 20 },
  /** Hallola/Button. DM Sans SemiBold 16/24 (Figma v3). */
  button: { fontFamily: font.textSemiBold, fontSize: 16, lineHeight: 24 },
  /** Hallola/Label. DM Sans SemiBold 12/16, uppercase, tracked 8%. */
  label: {
    fontFamily: font.textSemiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 12 * 0.08,
    textTransform: 'uppercase',
  },
} as const;

export type TypeStyle = keyof typeof type;

/** Spacing scale in px (--space-…). */
export const space = {
  4: 4,
  8: 8,
  12: 12,
  16: 16,
  24: 24,
  32: 32,
  48: 48,
} as const;

/** Left and right margin on every screen (--space-screen-margin). */
export const screenMargin = 20;

export const radius = {
  /** Tags (--radius-small). */
  small: 6,
  /** Buttons, inputs, photo tiles (--radius-medium). */
  medium: 10,
  /** Cards (--radius-large). */
  large: 14,
  /** Chips and switches: fully round (--radius-pill). */
  pill: 999,
} as const;

export const borderWidth = {
  /** Resting outlines (--border-width-default). */
  default: 1,
  /** Selected, focused-field and error outlines (--border-width-strong). */
  strong: 2,
  /** The focus ring, in `selected`, drawn outside the control. */
  focus: 3,
} as const;

/** Hallola/Raised: the Orange Pressed edge under a primary button, in px. */
export const elevation = { raised: 3 } as const;

/** Shadow colors from Figma (color/button-inner-shadow, color/button-shadow). Same in both modes. */
export const shadow = {
  /** Pressed primary sinks in: an inner shadow along the top edge. */
  buttonInner: '#400F0073',
  /** Soft drop under floating buttons. */
  button: '#1A140F38',
  /** Photo scrim, top (color/shade-0) to bottom (color/shade-60), so white labels read on any photo. */
  scrimTop: '#00000000',
  scrimBottom: '#00000099',
  /** Behind a photo opened full screen, in both modes, with white controls on it. */
  photoBackdrop: '#000000',
  onPhoto: '#FFFFFF',
} as const;

/** Smallest tap target on any control. */
export const hitTarget = 44;
