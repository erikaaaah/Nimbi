import { router } from 'expo-router';
import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ChipChoice, Panel, toggle } from '@/components/app/blocks';
import { StitchDivider } from '@/components/app/stitch';
import { Texture } from '@/components/ds/art';
import { GraphPaper } from '@/components/ds/brand';
import { Button, Tag } from '@/components/ds/controls';
import { Notion, type NotionName } from '@/components/ds/notions';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';

/** Who makes each piece (Figma DT2 "Who makes what"), with the notion that stands for it. */
const PIECES: { piece: string; who: string; notion: NotionName }[] = [
  { piece: 'Wings and fitting', who: 'Rosa makes', notion: 'scissors' },
  { piece: 'Skirt', who: "Marisol makes, with Rosa's plan", notion: 'needle' },
  { piece: 'Fleece underlayer', who: 'Buy', notion: 'spool' },
];

/**
 * DT2 · Design session: the session card (Rosa and Marisol, stitched together), two sketch
 * options on the cutting mat, what you decided together, and who makes what.
 */
export default function DesignSessionScreen() {
  const [option, setOption] = useState('Option A');
  const [wings, setWings] = useState<string | null>(null);
  const [skirt, setSkirt] = useState<string[]>(['Tulle and elastic']);
  const [warmth, setWarmth] = useState<string | null>(null);

  const choices = [
    { label: 'Wings', node: <ChipChoice options={['Umbrella frame', 'Foam dome']} value={wings} onChange={setWings} /> },
    { label: 'Skirt', node: <ChipChoice options={['Tulle and elastic', 'Extra gems +$15']} value={skirt} multi onChange={(o) => setSkirt(toggle(skirt, o))} /> },
    { label: 'Warmth', node: <ChipChoice options={['Fleece underlayer', 'Coat underneath']} value={warmth} onChange={setWarmth} /> },
  ];

  return (
    <AppScreen title="Draft with Rosa" tab="projects">
      <SessionCard />

      {/* The cutting mat: two sketches laid down a little crooked. Tap one to go with it. */}
      <View style={styles.mat}>
        <GraphPaper />
        <View style={styles.sketches} accessibilityRole="radiogroup">
          {['Option A', 'Option B'].map((o, i) => (
            <SketchSheet key={o} label={o} tilt={i === 0 ? -1.2 : 1.4} selected={option === o} onPress={() => setOption(o)} />
          ))}
        </View>
      </View>
      <Button label="✎  Sketch together" variant="secondary" block onPress={() => router.push('/projects/markup')} />

      <Panel style={styles.panel}>
        <Txt variant="label" color="inkMuted">
          Decided together
        </Txt>
        {choices.map((ch, i) => (
          <Fragment key={ch.label}>
            {i > 0 ? <StitchDivider /> : null}
            <View style={styles.choice}>
              <Txt variant="caption" color="inkMuted">
                {ch.label}
              </Txt>
              {ch.node}
            </View>
          </Fragment>
        ))}
      </Panel>

      <Panel style={styles.panel}>
        <Txt variant="label" color="inkMuted">
          Who makes what
        </Txt>
        {PIECES.map((p) => (
          <View key={p.piece} style={styles.piece} accessible accessibilityLabel={`${p.piece}: ${p.who}`}>
            <Notion name={p.notion} />
            <Txt style={styles.flex}>{p.piece}</Txt>
            <View style={styles.tag}>
              <Tag kind={p.who.startsWith('Rosa') ? 'commission' : 'forSale'} label={p.who} />
            </View>
          </View>
        ))}
      </Panel>
      <Panel tone="note">
        <Txt variant="caption">Rosa: Sewing the skirt yourselves saves about $40, and Mia can help pick the tulle.</Txt>
      </Panel>

      <Button label="Request a quote from Rosa" block onPress={() => router.push('/projects/draft-quote')} />
      <Button label="Save as a project" variant="secondary" block onPress={() => router.navigate('/projects')} />
    </AppScreen>
  );
}

/** Figma DT2 "session card": Rosa and Marisol joined by a stitched thread, when, and the call. */
function SessionCard() {
  const { c } = useTheme();
  return (
    <Texture name="linen" style={[styles.session, { borderColor: c.border }]}>
      <View style={styles.pair} accessible accessibilityLabel="Rosa and Marisol">
        <Avatar person="rosa" size={52} />
        <Thread />
        <Notion name="needle" size={30} />
        <Thread />
        <View style={[styles.initials, { backgroundColor: c.subtle }]}>
          <Txt variant="bodyStrong">MM</Txt>
        </View>
      </View>
      <View style={[styles.when, { borderColor: c.border, backgroundColor: c.surface }]}>
        <Txt variant="caption">Session · Thu 6:00 pm · 30 min</Txt>
      </View>
      <Txt variant="heading" accessibilityRole="header" style={styles.center}>
        Fairy wings
      </Txt>
      <Txt variant="caption" color="inkMuted" style={styles.center}>
        Designing together · Rosa and Marisol
      </Txt>
      <Button label="Join the video call" variant="secondary" block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'rosa' } })} />
    </Texture>
  );
}

/** A short run of Violet stitches between the two people. */
function Thread() {
  const { c } = useTheme();
  return (
    <Svg width={44} height={4}>
      <Line x1={2} y1={2} x2={42} y2={2} stroke={c.selected} strokeWidth={2.5} strokeDasharray="7 6" strokeLinecap="round" />
    </Svg>
  );
}

/** A sketch on a torn notebook page, with its spiral holes down the left edge. */
function SketchSheet({ label, tilt, selected, onPress }: { label: string; tilt: number; selected: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="radio" aria-checked={selected} accessibilityLabel={`${label}. Wing sketch, photo needed`} onPress={onPress} style={styles.sheetWrap}>
      {/* Always a transform array: a transform that comes and goes crashes native. */}
      <View
        style={[
          styles.sheet,
          { backgroundColor: c.surface, borderColor: selected ? c.selected : c.border, borderWidth: selected ? borderWidth.strong : borderWidth.default, transform: [{ rotate: `${tilt}deg` }] },
        ]}>
        <View style={styles.holes}>
          {Array.from({ length: 12 }, (_, i) => (
            <View key={i} style={[styles.hole, { backgroundColor: c.background, borderColor: c.border }]} />
          ))}
        </View>
        <Txt variant="caption" color="inkMuted" style={styles.center}>
          {`Photo needed\nWing sketch, ${label.replace('Option', 'option')}`}
        </Txt>
      </View>
      <Txt variant={selected ? 'bodyStrong' : 'caption'} color={selected ? 'ink' : 'inkMuted'}>
        {selected ? `${label} · picked` : label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  session: { padding: space[16], gap: space[12], alignItems: 'center', borderWidth: borderWidth.default },
  pair: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  initials: { minWidth: 52, height: 30, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space[8] },
  when: { borderWidth: borderWidth.default, borderRadius: radius.small, paddingHorizontal: space[8], paddingVertical: space[4] },
  mat: { borderRadius: radius.large, overflow: 'hidden', paddingHorizontal: space[16], paddingTop: space[24], paddingBottom: space[16] },
  sketches: { flexDirection: 'row', gap: space[12] },
  sheetWrap: { flex: 1, gap: space[8] },
  sheet: { height: 250, borderRadius: radius.small, justifyContent: 'center', paddingLeft: space[16], paddingRight: space[8] },
  holes: { position: 'absolute', left: -5, top: space[12], bottom: space[12], justifyContent: 'space-between' },
  hole: { width: 10, height: 10, borderRadius: 5, borderWidth: borderWidth.default },
  panel: { gap: space[12] },
  choice: { gap: space[8] },
  piece: { flexDirection: 'row', alignItems: 'center', gap: space[12], minHeight: 46 },
  // The tag sizes to its words and sits level with the piece name.
  tag: { justifyContent: 'center', flexShrink: 1 },
});
