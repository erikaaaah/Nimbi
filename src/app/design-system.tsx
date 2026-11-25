import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FIGURES, FitModel, Texture, type TextureName } from '@/components/ds/art';
import { CommissionCard, ProjectCard } from '@/components/ds/cards';
import {
  BackButton,
  Button,
  Check,
  Chip,
  Input,
  Note,
  OptionCard,
  PhotoOption,
  PhotoTile,
  Switch,
  Tag,
  type ButtonVariant,
} from '@/components/ds/controls';
import { MenuRow, TABS, TabBar, TabItem, TopBar } from '@/components/ds/navigation';
import { ThemeProvider, Txt, useTheme, type InteractionState } from '@/components/ds/theme';
import {
  borderWidth,
  color,
  elevation,
  radius,
  screenMargin,
  font,
  space,
  type ColorScheme,
  type ColorToken,
  type TypeStyle,
} from '@/constants/tokens';

/**
 * Design system: every token and every component in every state, in light and dark.
 * Mirrors the Figma frames "Foundations · Hallola" and "State matrix · 02 · Components and states".
 */
export default function DesignSystemScreen() {
  const [scheme, setScheme] = useState<ColorScheme | undefined>(undefined);
  return (
    <ThemeProvider scheme={scheme}>
      <Page scheme={scheme} setScheme={setScheme} />
    </ThemeProvider>
  );
}

function Page({
  scheme,
  setScheme,
}: {
  scheme: ColorScheme | undefined;
  setScheme: (s: ColorScheme | undefined) => void;
}) {
  const { c, scheme: current } = useTheme();
  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: c.background }]} edges={['top', 'left', 'right']}>
      <TopBar title="Design system" onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.column}>
          <View style={styles.intro}>
            <Txt variant="label" color="inkMuted">
              Hallola · Carnival
            </Txt>
            <Txt variant="display">Design system</Txt>
            <Txt color="inkMuted">
              Every token and every component, in every state it can be in. These are the real components from
              src/components/ds, not pictures of them. Hover them, press them, tab through them.
            </Txt>
            <View style={styles.row}>
              <Chip label="Follow device" selected={scheme === undefined} onPress={() => setScheme(undefined)} />
              <Chip label="Light" selected={scheme === 'light'} onPress={() => setScheme('light')} />
              <Chip label="Dark" selected={scheme === 'dark'} onPress={() => setScheme('dark')} />
            </View>
            <Txt variant="caption" color="inkMuted">
              {`Showing ${current} mode.`}
            </Txt>
          </View>

          <Heading id="01" title="Foundations" />
          <Colors />
          <TypeScale />
          <Spacing />
          <Radii />
          <Borders />

          <Heading id="02" title="Components and states" />
          <Txt color="inkMuted">
            Under each state: its name and the tokens that change from Default. Hover applies to pointer devices only;
            on touch, use Pressed. Selections use the sewn button, never a check mark.
          </Txt>
          <Buttons />
          <BackButtons />
          <Chips />
          <Tags />
          <Checks />
          <OptionCards />
          <PhotoOptions />
          <Inputs />
          <Textareas />
          <Cards />
          <Switches />
          <TabItems />
          <TabBars />
          <TopBars />
          <MenuRows />
          <Button3D />
          <PhotoTiles />
          <FitModels />
          <Textures />
          <Notes />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ================================================================ layout */

function Heading({ id, title }: { id: string; title: string }) {
  const { c } = useTheme();
  return (
    <View style={[styles.heading, { borderTopColor: c.border }]}>
      <Txt variant="label" color="accentPressed">
        {id}
      </Txt>
      <Txt variant="heading" accessibilityRole="header">
        {title}
      </Txt>
    </View>
  );
}

function Section({ title, spec, children }: { title: string; spec: string; children: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={[styles.section, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Txt variant="headingSmall" accessibilityRole="header">
        {title}
      </Txt>
      <Txt variant="caption" color="inkMuted" style={styles.spec}>
        {spec}
      </Txt>
      <View style={styles.cells}>{children}</View>
    </View>
  );
}

/** One state in the matrix: the live component, its name, and the tokens that change. */
function Cell({ name, tokens, width = 170, children }: { name: string; tokens?: string; width?: number; children: ReactNode }) {
  return (
    <View style={[styles.cell, { width }]}>
      <View style={styles.cellBody}>{children}</View>
      <Txt variant="label">{name}</Txt>
      {tokens ? (
        <Txt variant="caption" color="inkMuted">
          {tokens}
        </Txt>
      ) : null}
    </View>
  );
}

/* =========================================================== foundations */

const COLOR_GROUPS: { title: string; tokens: ColorToken[] }[] = [
  { title: 'Ground', tokens: ['background', 'surface', 'subtle', 'border', 'borderStrong'] },
  { title: 'Ink', tokens: ['ink', 'inkMuted', 'inkDisabled', 'onAccent', 'onInk', 'onStatus'] },
  { title: 'Action', tokens: ['accent', 'accentHover', 'accentPressed', 'raisedEdge', 'disabled'] },
  { title: 'Selection', tokens: ['selected', 'selectedInk', 'selectedTint'] },
  { title: 'Status', tokens: ['alert', 'success', 'attention', 'note', 'stitch'] },
];

function Colors() {
  const { c, scheme } = useTheme();
  return (
    <Section
      title="Color"
      spec="Light and dark share the same names, so a screen never says which mode it is in. Screens use these tokens, never raw hex values. Each swatch shows this mode's value; the other mode's is underneath.">
      {COLOR_GROUPS.map((g) => (
        <View key={g.title} style={styles.colorGroup}>
          <Txt variant="label" color="inkMuted">
            {g.title}
          </Txt>
          <View style={styles.cells}>
            {g.tokens.map((t) => (
              <View key={t} style={styles.swatchCell}>
                <View style={[styles.swatch, { backgroundColor: c[t], borderColor: c.border }]} />
                <Txt variant="bodyStrong">{t}</Txt>
                <Txt variant="caption">{c[t].toUpperCase()}</Txt>
                <Txt variant="caption" color="inkMuted">
                  {`${scheme === 'light' ? 'dark' : 'light'} ${color[scheme === 'light' ? 'dark' : 'light'][t].toUpperCase()}`}
                </Txt>
              </View>
            ))}
          </View>
        </View>
      ))}
    </Section>
  );
}

const TYPE_SAMPLES: { style: TypeStyle; name: string; sample: string; use: string }[] = [
  { style: 'display', name: 'Display', sample: 'Make the costume', use: 'Sora Bold 32/38 · one per screen' },
  { style: 'heading', name: 'Heading', sample: 'Your plan', use: 'Sora SemiBold 24/30 · section titles' },
  { style: 'headingSmall', name: 'Heading small', sample: 'Costumes, creatures and anything that glows', use: 'DM Sans SemiBold 18/24 · card titles, prices' },
  { style: 'body', name: 'Body', sample: 'Use the directions yourself or send the same design to a maker.', use: 'DM Sans 16/24 · reading text' },
  { style: 'bodyStrong', name: 'Body strong', sample: 'Create account', use: 'DM Sans SemiBold 16/24 · top bar titles, options' },
  { style: 'caption', name: 'Caption', sample: 'Rosa Diaz · Berkeley · 3 slots in Nov', use: 'DM Sans 14/20 · metadata, chips, helpers' },
  { style: 'button', name: 'Button', sample: 'Request a quote', use: 'DM Sans Bold 18/24 · button labels' },
  { style: 'label', name: 'Label', sample: 'Price bands', use: 'DM Sans SemiBold 12/16 · uppercase, tracked 8%' },
];

function TypeScale() {
  const { c } = useTheme();
  return (
    <Section
      title="Type"
      spec="Sora for display and headings, DM Sans for everything people read, tap, sign or pay. Fasthand is for the wordmark and celebrations only.">
      <View style={styles.stack}>
        {TYPE_SAMPLES.map((t) => (
          <View key={t.style} style={[styles.typeRow, { borderBottomColor: c.border }]}>
            <View style={styles.typeMeta}>
              <Txt variant="label">{t.name}</Txt>
              <Txt variant="caption" color="inkMuted">
                {t.use}
              </Txt>
            </View>
            <Txt variant={t.style} style={styles.typeSample}>
              {t.sample}
            </Txt>
          </View>
        ))}
        <View style={styles.typeRow}>
          <View style={styles.typeMeta}>
            <Txt variant="label">Wordmark</Txt>
            <Txt variant="caption" color="inkMuted">
              Fasthand · wordmark and celebrations only
            </Txt>
          </View>
          <Txt style={[styles.typeSample, styles.wordmark, { color: c.accent }]}>Hallola</Txt>
        </View>
      </View>
    </Section>
  );
}

function Spacing() {
  const { c } = useTheme();
  const steps = [...Object.values(space), screenMargin].sort((a, b) => a - b);
  return (
    <Section title="Spacing" spec="A 4 px scale. Every screen has a 20 px margin left and right. Cards use 16 padding and a 12 gap.">
      <View style={styles.stack}>
        {steps.map((s, i) => (
          <View key={`${s}-${i}`} style={styles.spaceRow}>
            <Txt variant="caption" color="inkMuted" style={styles.spaceLabel}>
              {s === screenMargin && i === steps.indexOf(screenMargin) ? `${s} · screen margin` : `${s}`}
            </Txt>
            <View style={[styles.spaceBar, { width: s * 4, backgroundColor: c.accent }]} />
          </View>
        ))}
      </View>
    </Section>
  );
}

function Radii() {
  const { c } = useTheme();
  const items: { name: string; r: number; use: string }[] = [
    { name: 'small', r: radius.small, use: '6 · tags, photos' },
    { name: 'medium', r: radius.medium, use: '10 · buttons, inputs, options' },
    { name: 'large', r: radius.large, use: '14 · cards' },
    { name: 'pill', r: radius.pill, use: 'full · chips, switches' },
  ];
  return (
    <Section title="Radius" spec="Four corners, from tags to chips.">
      {items.map((i) => (
        <Cell key={i.name} name={i.name} tokens={i.use} width={150}>
          <View style={[styles.radiusBox, { borderRadius: i.r, borderColor: c.ink, backgroundColor: c.subtle }]} />
        </Cell>
      ))}
    </Section>
  );
}

function Borders() {
  const { c } = useTheme();
  return (
    <Section
      title="Borders, focus and elevation"
      spec="1 px for resting outlines, 2 px for selected, focused fields and errors. Keyboard focus is a 3 px Violet ring outside the control. The primary button sits on a 3 px Orange Pressed edge (Hallola/Raised).">
      <Cell name="Default · 1 px" tokens="border">
        <View style={[styles.borderBox, { borderWidth: borderWidth.default, borderColor: c.border }]} />
      </Cell>
      <Cell name="Strong · 2 px" tokens="ink, selected or alert">
        <View style={[styles.borderBox, { borderWidth: borderWidth.strong, borderColor: c.ink }]} />
      </Cell>
      <Cell name="Focus ring · 3 px" tokens="selected">
        <View style={[styles.borderBox, { borderWidth: borderWidth.focus, borderColor: c.selected }]} />
      </Cell>
      <Cell name="Raised · 3 px" tokens="raisedEdge under accent">
        <View
          style={[
            styles.borderBox,
            { backgroundColor: c.accent, boxShadow: `0 ${elevation.raised}px 0 ${c.raisedEdge}`, borderRadius: radius.medium },
          ]}
        />
      </Cell>
    </Section>
  );
}

/* ============================================================ components */

const STATES: { s?: InteractionState; disabled?: boolean; name: string }[] = [
  { name: 'Default' },
  { s: 'hover', name: 'Hover' },
  { s: 'pressed', name: 'Pressed' },
  { disabled: true, name: 'Disabled' },
  { s: 'focused', name: 'Focused' },
];

const BUTTON_TOKENS: Record<ButtonVariant, Record<string, string>> = {
  primary: {
    Default: 'fill accent · text on-accent · raised edge (Hallola/Raised)',
    Hover: 'fill accent-hover · raised edge',
    Pressed: 'fill accent-pressed · flat',
    Disabled: 'fill disabled · text ink-disabled · flat',
    Focused: '3 px focus ring · selected',
  },
  secondary: {
    Default: 'fill surface · 2 px ink border · text ink',
    Hover: 'fill subtle',
    Pressed: 'fill ink · text on-ink',
    Disabled: 'fill disabled · border · text ink-disabled',
    Focused: '3 px focus ring · selected',
  },
  link: {
    Default: 'text accent-pressed, underlined',
    Hover: 'text ink, no underline',
    Pressed: 'fill subtle · text accent-pressed',
    Disabled: 'text ink-disabled',
    Focused: '3 px focus ring · selected',
  },
};

function Buttons() {
  const labels: Record<ButtonVariant, string> = {
    primary: 'Request a quote',
    secondary: 'Design it together',
    link: 'See your plan',
  };
  return (
    <Section
      title="Button"
      spec="Primary = what you do (one per screen); raised with a 3 px Orange Pressed edge (Hallola/Raised), flat when pressed. Secondary = an alternative path. Link = inline navigation. Label: Hallola/Button. Disabled is flat and not focusable.">
      {(['primary', 'secondary', 'link'] as ButtonVariant[]).flatMap((v) =>
        STATES.map((st) => (
          <Cell key={`${v}-${st.name}`} name={`${v} · ${st.name}`} tokens={BUTTON_TOKENS[v][st.name]} width={230}>
            <Button label={labels[v]} variant={v} previewState={st.s} disabled={st.disabled} />
          </Cell>
        )),
      )}
    </Section>
  );
}

function BackButtons() {
  return (
    <Section title="Back button" spec='Top bar back link. Graphite chevron + "Back" (Body). Hit area 44 × 44. No hover tint: it lives on Paper.'>
      <Cell name="Default" tokens="chevron + label ink">
        <BackButton />
      </Cell>
      <Cell name="Pressed" tokens="ink-muted">
        <BackButton previewState="pressed" />
      </Cell>
      <Cell name="Disabled" tokens="ink-disabled">
        <BackButton disabled />
      </Cell>
    </Section>
  );
}

function Chips() {
  return (
    <Section title="Chip" spec="Filters and choices. Selected = Graphite fill. Fully round (radius/full). Caption text style.">
      <Cell name="Default" tokens="fill surface · border">
        <Chip label="Creatures" />
      </Cell>
      <Cell name="Hover" tokens="border ink-muted">
        <Chip label="Creatures" previewState="hover" />
      </Cell>
      <Cell name="Pressed" tokens="fill subtle · border ink">
        <Chip label="Creatures" previewState="pressed" />
      </Cell>
      <Cell name="Selected" tokens="fill ink · text on-ink">
        <Chip label="Kids' costumes" selected />
      </Cell>
      <Cell name="Disabled" tokens="fill background · text ink-disabled">
        <Chip label="Creatures" disabled />
      </Cell>
      <Cell name="Focused" tokens="3 px focus ring · selected">
        <Chip label="Creatures" previewState="focused" />
      </Cell>
    </Section>
  );
}

function Tags() {
  return (
    <Section
      title="Tag"
      spec="Read-only labels. No interactive states. Project is Violet (selected); Chartreuse and Sunbeam always carry Graphite text.">
      <Cell name="Commission" tokens="fill ink · text on-ink">
        <Tag kind="commission" label="Commission" />
      </Cell>
      <Cell name="Project" tokens="fill selected · text on-accent">
        <Tag kind="project" label="Project" />
      </Cell>
      <Cell name="Done" tokens="fill success · text on-status">
        <Tag kind="done" label="Done" />
      </Cell>
      <Cell name="New" tokens="fill attention · text on-status">
        <Tag kind="new" label="New" />
      </Cell>
      <Cell name="For sale" tokens="fill surface · border · text ink">
        <Tag kind="forSale" label="For sale" />
      </Cell>
    </Section>
  );
}

function Checks() {
  return (
    <Section
      title="Check"
      spec="The selection mark, 40 px. On = the orange sewn button (four holes, cream cross-stitch), never a check mark. Off = an empty round outline; Error = outline in alert red; Disabled = 40% strength. Used inside Option card.">
      <Cell name="Off · Default" tokens="surface · 2 px ink-muted ring">
        <Check />
      </Cell>
      <Cell name="On · Default" tokens="sewn button · orange, cream cross-stitch">
        <Check on />
      </Cell>
      <Cell name="Off · Disabled" tokens="background · 2 px border ring">
        <Check disabled />
      </Cell>
      <Cell name="On · Disabled" tokens="sewn button at 40%">
        <Check on disabled />
      </Cell>
      <Cell name="Off · Error" tokens="2 px alert ring">
        <Check error />
      </Cell>
      <Cell name="Off · Focused" tokens="3 px focus ring · selected">
        <Check focused />
      </Cell>
      <Cell name="On · Focused" tokens="3 px focus ring · selected">
        <Check on focused />
      </Cell>
    </Section>
  );
}

function OptionCards() {
  const [picked, setPicked] = useState(false);
  const base = { title: 'Get a costume made', description: 'Find a maker and commission it' };
  return (
    <Section
      title="Option card"
      spec="One choice in a question (onboarding, + Post). Selected = 2 px Violet outline, the sewn button (Check on), words in Orange Pressed (Hallola Orange is too light for 16 px text). Error = 2 px Alert outline when a required question has no answer; the message sits under the group.">
      <Cell name="Default" tokens="surface · 1 px border · check off" width={320}>
        <OptionCard {...base} />
      </Cell>
      <Cell name="Hover" tokens="1 px ink-muted" width={320}>
        <OptionCard {...base} previewState="hover" />
      </Cell>
      <Cell name="Pressed" tokens="fill subtle" width={320}>
        <OptionCard {...base} previewState="pressed" />
      </Cell>
      <Cell name="Selected" tokens="2 px selected · words accent-pressed · sewn button" width={320}>
        <OptionCard {...base} selected />
      </Cell>
      <Cell name="Disabled" tokens="fill background · text ink-disabled" width={320}>
        <OptionCard {...base} disabled />
      </Cell>
      <Cell name="Error" tokens="2 px alert · check error" width={320}>
        <OptionCard {...base} error />
      </Cell>
      <Cell name="Focused" tokens="3 px focus ring · selected" width={320}>
        <OptionCard {...base} previewState="focused" />
      </Cell>
      <Cell name="Try it" tokens="Tap to select" width={320}>
        <OptionCard {...base} selected={picked} onPress={() => setPicked(!picked)} />
      </Cell>
    </Section>
  );
}

function PhotoOptions() {
  return (
    <Section
      title="Photo option"
      spec="Pick a look or theme by photo. Selected = Violet stitching (2 px dashed) around the photo and the label in Orange Pressed. Use real makers' photos.">
      <Cell name="Default" tokens="surface · 1 px border">
        <PhotoOption label="Whimsical" />
      </Cell>
      <Cell name="Hover" tokens="1 px ink-muted">
        <PhotoOption label="Whimsical" previewState="hover" />
      </Cell>
      <Cell name="Pressed" tokens="fill background">
        <PhotoOption label="Whimsical" previewState="pressed" />
      </Cell>
      <Cell name="Selected" tokens="2 px dashed selected (stitching) · label accent-pressed">
        <PhotoOption label="Whimsical" selected />
      </Cell>
      <Cell name="Disabled" tokens="fill background · photo disabled · label ink-disabled">
        <PhotoOption label="Whimsical" disabled />
      </Cell>
    </Section>
  );
}

function Inputs() {
  const [text, setText] = useState('');
  const field = { label: 'Neighborhood', placeholder: 'Fruitvale, Oakland', helper: 'Only your neighborhood shows.' };
  return (
    <Section
      title="Input"
      spec="Label (Label style) + Field + Helper. Focused = 2 px Graphite border. Error = 2 px Alert border and the helper becomes the error message in Alert. Disabled = Paper fill, Stone text.">
      <Cell name="Default" tokens="1 px border" width={260}>
        <Input {...field} />
      </Cell>
      <Cell name="Hover" tokens="1 px ink-muted" width={260}>
        <Input {...field} previewState="hover" />
      </Cell>
      <Cell name="Focused" tokens="2 px ink (the pressed state)" width={260}>
        <Input {...field} value="Fruitvale, Oak" previewState="focused" />
      </Cell>
      <Cell name="Disabled" tokens="fill background · text ink-disabled" width={260}>
        <Input {...field} disabled />
      </Cell>
      <Cell name="Error" tokens="2 px alert · helper in alert" width={260}>
        <Input {...field} label="Email" placeholder="you@email.com" error="Add an email so we can send your code." />
      </Cell>
      <Cell name="Try it" tokens="Type here" width={260}>
        <Input {...field} value={text} onChangeText={setText} />
      </Cell>
    </Section>
  );
}

function Textareas() {
  const field = {
    label: 'Describe the costume',
    placeholder: 'Fairy wings that sparkle, red and lavender, sized for a 7-year-old',
    helper: 'Colors, size and anything that should glow.',
    multiline: true,
  };
  return (
    <Section
      title="Textarea"
      spec="Multi-line Input. Same states and tokens as Input; field is at least 120 tall and grows with the text. Error replaces the helper with the message in Alert.">
      <Cell name="Default" tokens="1 px border · min 120 tall" width={260}>
        <Input {...field} />
      </Cell>
      <Cell name="Hover" tokens="1 px ink-muted" width={260}>
        <Input {...field} previewState="hover" />
      </Cell>
      <Cell name="Focused" tokens="2 px ink" width={260}>
        <Input {...field} previewState="focused" />
      </Cell>
      <Cell name="Disabled" tokens="fill background · text ink-disabled" width={260}>
        <Input {...field} disabled />
      </Cell>
      <Cell name="Error" tokens="2 px alert · helper in alert" width={260}>
        <Input {...field} error="Tell us a little about it first." />
      </Cell>
    </Section>
  );
}

function Cards() {
  const commission = {
    title: 'Costumes, creatures and anything that glows',
    meta: 'Rosa Diaz · Berkeley · 3 slots in Nov',
    price: '$150–$400',
  };
  const project = { title: 'Vigilante', credits: 'Chest armor by Sam · elbow pads by you', progress: '1 of 5 pieces done' };
  return (
    <Section
      title="Card"
      spec="Commission card (listings) and Project card (a costume made together; violet). Whole card is the tap target. Radius/large, 16 padding, 12 gap.">
      <Cell name="Commission · Default" tokens="surface · 1 px border" width={300}>
        <CommissionCard {...commission} />
      </Cell>
      <Cell name="Commission · Hover" tokens="1 px ink-muted" width={300}>
        <CommissionCard {...commission} previewState="hover" />
      </Cell>
      <Cell name="Commission · Pressed" tokens="fill background · 1 px ink" width={300}>
        <CommissionCard {...commission} previewState="pressed" />
      </Cell>
      <Cell name="Project · Default" tokens="surface · 2 px selected" width={300}>
        <ProjectCard {...project} />
      </Cell>
      <Cell name="Project · Hover" tokens="2 px selected-ink" width={300}>
        <ProjectCard {...project} previewState="hover" />
      </Cell>
      <Cell name="Project · Pressed" tokens="fill background · 2 px selected-ink" width={300}>
        <ProjectCard {...project} previewState="pressed" />
      </Cell>
    </Section>
  );
}

function Switches() {
  const [on, setOn] = useState(true);
  return (
    <Section
      title="Switch"
      spec="On = Orange track. Off = Graphite 70 track (3:1+ against White and Paper). Disabled = Mist track, no interaction. Pair with a visible text label.">
      <Cell name="Off · Default" tokens="track ink-muted · knob on-accent">
        <Switch label="Pickup" value={false} />
      </Cell>
      <Cell name="Off · Disabled" tokens="track disabled · knob surface">
        <Switch label="Pickup" value={false} disabled />
      </Cell>
      <Cell name="On · Default" tokens="track accent · knob on-accent">
        <Switch label="Ship" value />
      </Cell>
      <Cell name="On · Disabled" tokens="track disabled · knob surface">
        <Switch label="Ship" value disabled />
      </Cell>
      <Cell name="Off · Focused" tokens="3 px focus ring · selected">
        <Switch label="Pickup" value={false} previewState="focused" />
      </Cell>
      <Cell name="On · Focused" tokens="3 px focus ring · selected">
        <Switch label="Ship" value previewState="focused" />
      </Cell>
      <Cell name="Try it" tokens="Tap to switch">
        <Switch label={on ? 'On' : 'Off'} value={on} onValueChange={setOn} />
      </Cell>
    </Section>
  );
}

function TabItems() {
  return (
    <Section
      title="Tab item"
      spec="One of five bottom tabs. Selected = Orange icon + Orange Pressed label (Orange alone is too light for 14 px text).">
      <Cell name="Default" tokens="icon + label ink-muted" width={110}>
        <TabItem name="discover" label="Discover" />
      </Cell>
      <Cell name="Pressed" tokens="fill subtle · ink" width={110}>
        <TabItem name="discover" label="Discover" previewState="pressed" />
      </Cell>
      <Cell name="Selected" tokens="icon accent · label accent-pressed" width={110}>
        <TabItem name="discover" label="Discover" selected />
      </Cell>
    </Section>
  );
}

function TabBars() {
  const [active, setActive] = useState(TABS[0].name);
  return (
    <Section
      title="Tab bar"
      spec="Bottom navigation on every main screen: five Tab items, one Selected. White fill, 1 px top border. Add the device safe-area inset below it in code.">
      {TABS.map((t) => (
        <Cell key={t.name} name={t.label} tokens={t.name === 'discover' ? 'surface · 1 px top border' : undefined} width={390}>
          <TabBar active={t.name} />
        </Cell>
      ))}
      <Cell name="Try it" tokens="Tap a tab" width={390}>
        <TabBar active={active} onChange={setActive} />
      </Cell>
    </Section>
  );
}

function TopBars() {
  const noop = () => {};
  return (
    <Section
      title="Top bar"
      spec="Every screen. Paper fill, 20 px screen margin. Left and right slots are 96 wide so the title stays centered. Title: Body strong. Optional action in Orange Pressed (Body strong).">
      <Cell name="Back" tokens="background · Back + title" width={390}>
        <TopBar title="Create account" onBack={noop} />
      </Cell>
      <Cell name="Back + action" tokens="+ action accent-pressed" width={390}>
        <TopBar title="Create account" onBack={noop} action="Skip" onAction={noop} />
      </Cell>
      <Cell name="Title only" tokens="title only (tab roots)" width={390}>
        <TopBar title="Projects" />
      </Cell>
    </Section>
  );
}

function MenuRows() {
  return (
    <Section
      title="Menu row"
      spec="Settings and account lists. Full-width row, 1 px divider on the bottom only. Whole row is the tap target.">
      <Cell name="Default" tokens="fill surface · bottom border" width={260}>
        <MenuRow label="Payment methods" />
      </Cell>
      <Cell name="Hover" tokens="fill background" width={260}>
        <MenuRow label="Payment methods" previewState="hover" />
      </Cell>
      <Cell name="Pressed" tokens="fill subtle" width={260}>
        <MenuRow label="Payment methods" previewState="pressed" />
      </Cell>
      <Cell name="Disabled" tokens="text ink-disabled" width={260}>
        <MenuRow label="Payment methods" disabled />
      </Cell>
    </Section>
  );
}

function Button3D() {
  return (
    <Section
      title="Button · 3D (prototype)"
      spec="Raised primary button used in onboarding: the primary Button at full width (block). Default has the Orange Pressed lip; Pressed sinks in; Disabled is flat; Focused adds the 3 px focus ring.">
      <Cell name="Default" tokens="raised edge" width={300}>
        <Button label="Button" block />
      </Cell>
      <Cell name="Pressed" tokens="inner shadow, no lip" width={300}>
        <Button label="Button" block previewState="pressed" />
      </Cell>
      <Cell name="Disabled" tokens="fill disabled · text ink-disabled" width={300}>
        <Button label="Button" block disabled />
      </Cell>
      <Cell name="Focused" tokens="3 px focus ring · selected" width={300}>
        <Button label="Button" block previewState="focused" />
      </Cell>
    </Section>
  );
}

function PhotoTiles() {
  return (
    <Section
      title="Photo tile (prototype)"
      spec="Picture choices in onboarding (styles, crafts). Stitched border inside; Selected = Violet stitches and Orange name; Disabled at 40%; Focused adds the ring.">
      <Cell name="Unselected" tokens="stitch white" width={190}>
        <PhotoTile label="Style" />
      </Cell>
      <Cell name="Selected" tokens="Violet outline and stitches · orange name" width={190}>
        <PhotoTile label="Style" selected />
      </Cell>
      <Cell name="Disabled" tokens="40% strength" width={190}>
        <PhotoTile label="Style" disabled />
      </Cell>
      <Cell name="Focused" tokens="3 px focus ring · selected" width={190}>
        <PhotoTile label="Style" previewState="focused" />
      </Cell>
    </Section>
  );
}

function FitModels() {
  return (
    <Section
      title="Fit model"
      spec="Figures for fit models and measuring: age, body shape and pets. Outline = ink, wash = ink-muted at 25%, so both follow Light and Dark. Never a photo of the person.">
      {FIGURES.map((f) => (
        <Cell key={f.name} name={f.label} tokens={f.group} width={120}>
          <View style={styles.figure}>
            <FitModel figure={f.name} label={f.label} />
          </View>
        </Cell>
      ))}
    </Section>
  );
}

function Textures() {
  const items: { name: TextureName; use: string }[] = [
    { name: 'linen', use: 'everyday · tint 90%' },
    { name: 'burlap', use: 'celebrations · tint 35% · stitched card on top' },
    { name: 'kraft', use: 'print and packaging · tint 20%' },
  ];
  return (
    <Section
      title="Background textures"
      spec="Photo textures (royalty-free, Unsplash) for special surfaces. Linen = everyday; Burlap = celebrations, always under a stitched Paper card; Kraft = print. The tint is the background color, so each adapts to Light and Dark.">
      {items.map((t) => (
        <Cell key={t.name} name={t.name} tokens={t.use} width={200}>
          <Texture name={t.name} style={styles.texture} />
        </Cell>
      ))}
    </Section>
  );
}

function Notes() {
  return (
    <Section
      title="Note"
      spec="Reassurance next to money or commitments. Cream fill, Graphite text. Not for errors (errors live on the field, in Alert).">
      <Cell name="Static" tokens="fill note · text ink (Caption)" width={320}>
        <Note>Nothing is charged until you accept a quote.</Note>
      </Cell>
    </Section>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { alignItems: 'center', paddingBottom: space[48] },
  column: { width: '100%', maxWidth: 1200, paddingHorizontal: screenMargin, gap: space[24] },
  intro: { gap: space[12], paddingTop: space[16] },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  heading: { gap: space[4], borderTopWidth: borderWidth.default, paddingTop: space[24], marginTop: space[16] },
  section: { borderRadius: radius.large, borderWidth: borderWidth.default, padding: space[24], gap: space[8] },
  spec: { maxWidth: 760 },
  cells: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[24], rowGap: space[24], marginTop: space[12] },
  cell: { gap: space[4], maxWidth: '100%' },
  cellBody: { marginBottom: space[8], alignItems: 'stretch' },
  colorGroup: { width: '100%', gap: space[4] },
  swatchCell: { width: 140, gap: 2 },
  swatch: { height: 56, borderRadius: radius.medium, borderWidth: borderWidth.default, marginBottom: space[4] },
  stack: { width: '100%', gap: space[12] },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space[16], paddingBottom: space[12], borderBottomWidth: StyleSheet.hairlineWidth },
  typeMeta: { width: 220, gap: 2 },
  typeSample: { flex: 1, minWidth: 220 },
  wordmark: { fontFamily: font.wordmark, fontSize: 48, lineHeight: 60 },
  spaceRow: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  spaceLabel: { width: 130 },
  spaceBar: { height: 12, borderRadius: 2 },
  radiusBox: { width: 96, height: 64, borderWidth: borderWidth.strong },
  borderBox: { width: 120, height: 56, borderRadius: radius.medium },
  figure: { height: 120, justifyContent: 'flex-end' },
  texture: { height: 260 },
});

