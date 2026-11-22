/**
 * Greyscale wireframe tokens. These match the Week 6 hi-fi wireframes in Figma.
 * The Fusion palette (Work Table, Field Guide, Parade) replaces these values later;
 * keep screens pointing at tokens, never raw colors, so that swap is one file.
 */

export const Colors = {
  text: '#111111',
  textSecondary: '#5C5C5C',
  textMuted: '#8A8A8A',
  background: '#FFFFFF',
  surface: '#F2F2F2',
  placeholder: '#E4E4E4',
  border: '#1A1A1A',
  borderSoft: '#D4D4D4',
  primary: '#111111',
  onPrimary: '#FFFFFF',
  // Reserved for the studio assistant ("fairy"). In the brand this becomes #FFD426.
  assistant: '#FFFFFF',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  small: 6,
  medium: 10,
  pill: 999,
} as const;

export const Type = {
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  small: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  eyebrow: { fontSize: 11, lineHeight: 14, fontWeight: '600', letterSpacing: 0.8 },
} as const;

/** Phone-width column, centered on tablets and in the browser. */
export const MaxContentWidth = 560;
