import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { GraphPaper, SolidBlock } from '@/components/ds/brand';
import { Button, Input, OptionCard } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { FocusRing, Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, screenMargin, shadow, space } from '@/constants/tokens';

import { TextLink, toggle } from './blocks';
import { Sheet } from './sheet';

/**
 * One onboarding question (Figma O3–O5c): "2 of 7", then a Linen header band with the
 * question and a line of help, then the answers on graph paper, Next and Skip.
 */
export function OnboardingStep({
  step,
  title,
  help,
  children,
  next,
  canNext = true,
  skip,
  nextLabel = 'Next',
  nextVariant = 'primary',
  plain,
  skipLabel = 'Skip',
  display,
}: {
  step?: string;
  title: string;
  help?: string;
  children?: ReactNode;
  /** Leave out when the answers are the way on (O7 · Let's get started). */
  next?: () => void;
  canNext?: boolean;
  skip?: () => void;
  nextLabel?: string;
  /** O6 uses an outlined Continue until a place is found. */
  nextVariant?: 'primary' | 'secondary';
  /** Plain paper, no band or graph paper (Figma O6 · Where you are). */
  plain?: boolean;
  /** O8 says "Skip for now". */
  skipLabel?: string;
  /** The big display title (O7). */
  display?: boolean;
}) {
  const { c } = useTheme();
  const tone = plain ? 'background' : 'subtle';
  return (
    <DsScreen
      background={plain ? undefined : <GraphPaper />}
      barTone={tone}
      topBar={<TopBar title={step ?? ''} tone={tone} onBack={() => router.back()} />}>
      <View style={[styles.band, { backgroundColor: c[tone] }]}>
        <Txt variant={display ? 'display' : 'heading'} accessibilityRole="header">
          {title}
        </Txt>
        {help ? <Txt color="inkMuted">{help}</Txt> : null}
      </View>
      {children}
      {next ? <Button label={nextLabel} variant={nextVariant} block disabled={!canNext} onPress={next} /> : null}
      {skip ? (
        plain ? (
          <TextLink center label={skipLabel} onPress={skip} />
        ) : (
          <SolidBlock center>
            <TextLink center label={skipLabel} onPress={skip} />
          </SolidBlock>
        )
      ) : null}
    </DsScreen>
  );
}

/** Pick-any option cards (O4) or pick-one (O5). */
export function OptionList({
  options,
  value,
  onChange,
  multi,
}: {
  options: { title: string; body?: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  multi?: boolean;
}) {
  return (
    <View style={styles.list}>
      {options.map((o) => (
        <OptionCard
          key={o.title}
          title={o.title}
          description={o.body}
          selected={value.includes(o.title)}
          onPress={() => onChange(multi ? toggle(value, o.title) : [o.title])}
        />
      ))}
    </View>
  );
}

export type Tile = { title: string; body: string };

/** O3 · the style tiles. Also in Edit profile; Discover's For you reads them. */
export const STYLES: Tile[] = [
  { title: 'Fantasy', body: 'Elves, fairies and enchanted armor' },
  { title: 'Sci-fi', body: 'Robots, space suits and cyberpunk' },
  { title: 'Spooky', body: 'Witches, ghosts and skeletons' },
  { title: 'Whimsical', body: 'Storybook and fairytale looks' },
  { title: 'Historical', body: 'Period gowns and uniforms' },
  { title: 'Anime', body: 'Anime, manga and game cosplay' },
  { title: 'Heroes and villains', body: 'Superheroes, villains and vigilantes' },
  { title: 'Creatures', body: 'Masks, monsters and fursuits' },
  { title: 'Cute and cozy', body: 'Soft, playful looks for all ages' },
];

/** O4 · what you'd like to do. Also in Edit profile; Discover's For you reads them. */
export const GOALS = [
  { title: 'Get a costume made', body: 'Find a maker and commission it' },
  { title: 'Make it myself, with help', body: "Plans, tips and makers who'll guide you" },
  { title: 'Sell or take commissions', body: "Open a shop when you're ready" },
  { title: 'Shop', body: 'Buy costumes, pieces and supplies' },
  { title: 'Swap materials', body: 'Trade leftovers with other makers' },
];

const linen = require('../../../assets/textures/linen.jpg');

/**
 * A stitched card: white, with a dashed Violet seam just inside the edge. Picked = Graphite
 * with light words (Figma O5bd). Used for styles (O3) and crafts (O5b, O5c).
 * Woven like fabric, and `tilt` (degrees) lays it down a little crooked, like swatches on a
 * table (Figma O3e).
 */
export function StitchedTile({
  title,
  body,
  selected,
  onPress,
  tilt = 0,
}: Tile & { selected: boolean; onPress: () => void; tilt?: number }) {
  const { c } = useTheme();
  const { handlers, focused } = useInteraction();
  return (
    // Always a transform array: a transform that comes and goes crashes native.
    <FocusRing on={focused} radius={radius.small} style={[styles.flex, { transform: [{ rotate: `${tilt}deg` }] }]}>
      <Pressable
        accessibilityRole="checkbox"
        aria-checked={selected}
        accessibilityLabel={`${title}. ${body}`}
        onPress={onPress}
        {...handlers}
        style={[
          styles.tile,
          { backgroundColor: selected ? c.ink : c.surface, borderColor: selected ? c.ink : c.border },
        ]}>
        {/* The weave sits in its own clipped layer, so the tile's shadow isn't clipped with it. */}
        <View style={styles.weave} pointerEvents="none">
          <Image source={linen} resizeMode="cover" style={[styles.fill, { opacity: selected ? 0.12 : 0.18 }]} />
        </View>
        {/* Thread purple when chosen (attention), gray stitching otherwise (quiet). */}
        <View style={[styles.seam, { borderColor: selected ? c.selected : c.inkDisabled }]}>
          <Txt variant="bodyStrong" color={selected ? 'onInk' : 'ink'}>
            {title}
          </Txt>
          <Txt variant="caption" color={selected ? 'onInk' : 'inkMuted'}>
            {body}
          </Txt>
        </View>
      </Pressable>
    </FocusRing>
  );
}

/** Stitched tiles two to a row. */
/** How much each tile leans in O3e, in degrees: small, and never two alike side by side. */
const TILTS = [1, -0.8, -0.6, 0.9, 0.6, -1, -0.9, 0.7];

export function TileGrid({
  tiles,
  isSelected,
  onPress,
  tilted,
}: {
  tiles: Tile[];
  isSelected: (title: string) => boolean;
  onPress: (title: string) => void;
  /** Lay the tiles down a little crooked (Figma O3e). */
  tilted?: boolean;
}) {
  const rows: Tile[][] = [];
  for (let i = 0; i < tiles.length; i += 2) rows.push(tiles.slice(i, i + 2));
  return (
    <View style={styles.grid} accessibilityRole="list">
      {rows.map((row, r) => (
        <View key={row[0].title} style={styles.row}>
          {row.map((t, i) => (
            <StitchedTile
              key={t.title}
              {...t}
              selected={isSelected(t.title)}
              onPress={() => onPress(t.title)}
              tilt={tilted ? TILTS[(r * 2 + i) % TILTS.length] : 0}
            />
          ))}
          {row.length === 1 ? <View style={styles.flex} /> : null}
        </View>
      ))}
    </View>
  );
}

export const CRAFTS: Tile[] = [
  { title: 'Needlework', body: 'Sewing, embroidery, knitting and crochet' },
  { title: 'Foam and armor', body: 'EVA foam and Worbla' },
  { title: 'Props', body: 'Weapons, wands and 3D prints' },
  { title: 'Wigs', body: 'Styling, cutting and coloring' },
  { title: 'Clay and sculpting', body: 'Horns, ears and small details' },
  { title: 'Painting', body: 'Brush, airbrush and weathering' },
  { title: 'Lights and LEDs', body: 'Wiring and light-up pieces' },
  { title: 'Leatherwork', body: 'Belts, straps and tooling' },
];

/** The skills behind a craft (O5bs). Only Needlework has its sheet in Figma so far. */
const CRAFT_SKILLS: Record<string, string[]> = {
  Needlework: ['Machine sewing', 'Hand sewing', 'Pattern drafting', 'Alterations', 'Embroidery', 'Knitting and crochet'],
};

/** "Machine sewing", "Hand sewing", "Alterations" → "Machine, hand and alterations" (Figma O5bd). */
function summarize(skills: string[]) {
  const words = skills.map((s, i) => {
    const w = s.replace(/ sewing$/, '');
    return i === 0 ? w : w.charAt(0).toLowerCase() + w.slice(1);
  });
  return words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : words[0];
}

/**
 * O5b and O5c: stitched craft tiles, plus "search, or type your own" for anything not listed.
 * With `skillSheets`, a craft that has skills opens a sheet to pick them (O5bs); the rest toggle.
 * `value` holds craft names, skill names and anything typed.
 */
export function CraftPicker({
  value,
  onChange,
  skillSheets,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  skillSheets?: boolean;
}) {
  const [text, setText] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const known = CRAFTS.map((t) => t.title);
  const allSkills = Object.values(CRAFT_SKILLS).flat();
  const typed = value.filter((v) => !known.includes(v) && !allSkills.includes(v));
  const tiles = [...CRAFTS, ...typed.map((t) => ({ title: t, body: 'Added by you' }))];
  const query = text.trim().toLowerCase();
  const shown = query ? tiles.filter((t) => `${t.title} ${t.body}`.toLowerCase().includes(query)) : tiles;

  const skillsOf = (craft: string) => (CRAFT_SKILLS[craft] ?? []).filter((s) => value.includes(s));
  const withSummary = shown.map((t) => {
    const picked = skillSheets ? skillsOf(t.title) : [];
    return picked.length ? { ...t, body: summarize(picked) } : t;
  });

  const press = (craft: string) => {
    if (skillSheets && CRAFT_SKILLS[craft]) setOpen(craft);
    else onChange(toggle(value, craft));
  };

  const sheetSkills = open ? CRAFT_SKILLS[open] : [];
  const setSheetSkills = (picked: string[]) => {
    if (!open) return;
    const others = value.filter((v) => !sheetSkills.includes(v) && v !== open);
    onChange(picked.length ? [...others, open, ...picked] : others);
  };

  return (
    <>
      <TileGrid tiles={withSummary} isSelected={(t) => value.includes(t)} onPress={press} />
      <Input
        label="Search, or type your own"
        hideLabel
        placeholder="⌕  Search, or type your own"
        value={text}
        onChangeText={setText}
        inputProps={{
          returnKeyType: 'done',
          onSubmitEditing: () => {
            const t = text.trim();
            if (t && !tiles.some((c) => c.title.toLowerCase() === t.toLowerCase())) onChange([...value, t]);
            setText('');
          },
        }}
      />
      <Sheet
        visible={open !== null}
        onClose={() => setOpen(null)}
        footer={
          <View style={styles.flex}>
            <Button label="Done" block onPress={() => setOpen(null)} />
          </View>
        }>
        {/* Figma O5bs uses the full heading size here, so the title is drawn in the body. */}
        <Txt variant="heading" accessibilityRole="header">
          {open ? `Which ${open.toLowerCase()} skills?` : ''}
        </Txt>
        <Txt color="inkMuted">Pick any. They show on your profile, and you can change them anytime.</Txt>
        <OptionList
          options={sheetSkills.map((title) => ({ title }))}
          value={value.filter((v) => sheetSkills.includes(v))}
          onChange={setSheetSkills}
          multi
        />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // Full-bleed Linen band under the top bar: undo the column's margin and top padding.
  band: {
    gap: space[8],
    marginHorizontal: -screenMargin,
    marginTop: -space[16],
    paddingHorizontal: screenMargin,
    paddingTop: space[24],
    paddingBottom: space[16],
  },
  list: { gap: space[12] },
  grid: { gap: space[12] },
  row: { flexDirection: 'row', gap: space[12] },
  fill: { width: '100%', height: '100%' },
  weave: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: radius.small, overflow: 'hidden' },
  tile: {
    flex: 1,
    borderRadius: radius.small,
    borderWidth: borderWidth.default,
    padding: space[4],
    boxShadow: `0 1px 3px ${shadow.button}`,
  },
  seam: {
    flex: 1,
    gap: space[4],
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.small - 2,
    paddingHorizontal: space[12],
    paddingVertical: space[12],
  },
});
