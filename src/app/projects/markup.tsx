import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View, type GestureResponderEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { ThemeProvider, Txt, useTheme } from '@/components/ds/theme';
import { color, palette, radius, screenMargin, space } from '@/constants/tokens';
import { photos } from '@/data/hallola';
import { clearMarkupTarget, markupTarget, marksFor, saveMarks, type Stroke } from '@/lib/markup';

/**
 * MU1 · Sketch and mark up. Always dark, like a photo editor. Draw with a finger or a stylus;
 * your marks sit on top of the picture. Marker draws freehand, Arrow drags out an arrow, and Text
 * drops a note where you tap.
 *
 * Opened from a piece or a request (markUp() in lib/markup), it shows your own pictures, with a
 * strip to switch between them; Done keeps the marks, Cancel drops them. Opened anywhere else,
 * it shows the demo: Mia's fairy wings sketch with Rosa's notes.
 */
export default function MarkupScreen() {
  return (
    <ThemeProvider scheme="dark">
      <Markup />
    </ThemeProvider>
  );
}

function Markup() {
  const { c } = useTheme();
  // Ink colors stay the same in light and dark: they're drawn on the picture, not the UI.
  const swatches = [color.light.accent, color.light.selected, color.light.surface, color.light.ink, color.light.success];
  const swatchNames = ['Orange', 'Violet', 'White', 'Graphite', 'Chartreuse'];
  const [ink, setInk] = useState<string>(swatches[0]);
  // Your own pictures, or null for the demo. Read once: it's cleared when Mark up closes.
  const [own] = useState(markupTarget);
  useEffect(() => clearMarkupTarget, []);
  const pictures = own?.photos ?? [];
  const [shown, setShown] = useState(own?.start ?? 0);
  const [page, setPage] = useState<'Photo' | 'Blank page'>(own && !pictures.length ? 'Blank page' : 'Photo');
  // Marks per picture (and the blank page) while you work; Done saves them.
  const key = !own ? `demo:${page}` : page === 'Photo' ? pictures[shown] : `blank:${own.title}`;
  const [drafts, setDrafts] = useState<Record<string, Stroke[]>>({});
  const strokes = drafts[key] ?? (own ? marksFor(key) : []);
  const setStrokes = (next: (s: Stroke[]) => Stroke[]) => setDrafts((all) => ({ ...all, [key]: next(all[key] ?? (own ? marksFor(key) : [])) }));
  // The line being drawn. Kept in a ref as well, because a quick swipe can end before React has
  // re-rendered with the latest point.
  const [live, setLiveState] = useState('');
  const liveRef = useRef('');
  const setLive = (next: string | ((d: string) => string)) => {
    liveRef.current = typeof next === 'function' ? next(liveRef.current) : next;
    setLiveState(liveRef.current);
  };
  const [tool, setTool] = useState<'Marker' | 'Text' | 'Arrow'>('Marker');
  const from = useRef({ x: 0, y: 0 });
  // A note being typed, where you tapped with Text.
  const [typing, setTyping] = useState<{ x: number; y: number; text: string } | null>(null);
  const placeNote = () => {
    if (typing?.text.trim()) setStrokes((s) => [...s, { text: typing.text.trim(), x: typing.x, y: typing.y, color: ink }]);
    setTyping(null);
  };
  const done = () => {
    // A note still being typed counts too.
    const all = typing?.text.trim() ? { ...drafts, [key]: [...strokes, { text: typing.text.trim(), x: typing.x, y: typing.y, color: ink }] } : drafts;
    if (own) Object.entries(all).forEach(([k, v]) => saveMarks(k, v));
    router.back();
  };

  // Plain touch-responder props: re-created each render, so they always see the current ink.
  const draw = {
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: () => true,
    onResponderGrant: (e: GestureResponderEvent) => {
      const { locationX: x, locationY: y } = e.nativeEvent;
      if (tool === 'Text') {
        // Tapping again puts down the note you were typing; otherwise start one here.
        if (typing) placeNote();
        else setTyping({ x, y, text: '' });
        return;
      }
      from.current = { x, y };
      setLive(tool === 'Arrow' ? '' : `M${x.toFixed(1)} ${y.toFixed(1)}`);
    },
    onResponderMove: (e: GestureResponderEvent) => {
      if (tool === 'Text') return;
      const { locationX: x, locationY: y } = e.nativeEvent;
      if (tool === 'Arrow') setLive(arrow(from.current, { x, y }));
      else setLive((d) => `${d} L${x.toFixed(1)} ${y.toFixed(1)}`);
    },
    onResponderRelease: () => {
      const d = liveRef.current;
      if (d) setStrokes((s) => [...s, { d, color: ink }]);
      setLive('');
    },
  };

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: c.background }]}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={10}>
          <Txt>Cancel</Txt>
        </Pressable>
        <Txt variant="bodyStrong" accessibilityRole="header">
          Mark up
        </Txt>
        <Pressable accessibilityRole="button" onPress={done} hitSlop={10}>
          <Txt variant="bodyStrong" color="accent">
            Done
          </Txt>
        </Pressable>
      </View>

      <View style={styles.switch}>
        {(['Photo', 'Blank page'] as const).filter((p) => p === 'Blank page' || !own || pictures.length).map((p) => (
          <Pressable
            key={p}
            accessibilityRole="tab"
            aria-selected={page === p}
            onPress={() => setPage(p)}
            style={[styles.switchBtn, page === p && { backgroundColor: c.ink }]}>
            <Txt variant="caption" style={{ color: page === p ? c.onInk : c.inkMuted }}>
              {p}
            </Txt>
          </Pressable>
        ))}
      </View>

      <View style={styles.canvasWrap}>
        <View style={[styles.canvas, { backgroundColor: page === 'Photo' ? c.surface : c.ink }]}>
          {/* The drawing area. The note box sits beside it, not in it, so typing doesn't count as a tap. */}
          <View
            style={StyleSheet.absoluteFill}
            accessibilityLabel={tool === 'Text' ? 'Drawing area. Tap where the note should go.' : tool === 'Arrow' ? 'Drawing area. Drag to draw an arrow.' : 'Drawing area. Draw with one finger.'}
            {...draw}>
          {page === 'Photo' ? (
            own ? (
              <Image source={{ uri: pictures[shown] }} style={StyleSheet.absoluteFill} resizeMode="contain" accessibilityIgnoresInvertColors />
            ) : (
              <Image source={photos.fairySketch} style={StyleSheet.absoluteFill} resizeMode="contain" />
            )
          ) : null}
          {/* Not touchable, so every point is measured from the drawing area, not from a line under the finger. */}
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
            {strokes.map((s, i) =>
              'd' in s ? <Path key={i} d={s.d} stroke={s.color} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null,
            )}
            {live ? <Path d={live} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
          </Svg>
          {page === 'Photo' && !own ? (
            <>
              <Label text="Lighter green here?" color={c.accent} style={{ top: '6%', left: '20%' }} />
              <Label text="Shorten the straps an inch" color={c.selected} style={{ top: '45%', left: '24%' }} />
              <Label text="Elastic straps" color={c.accent} style={{ top: '62%', left: '28%' }} />
            </>
          ) : null}
          {strokes.map((s, i) => ('text' in s ? <Label key={i} text={s.text} color={s.color} style={{ top: s.y - 14, left: s.x }} /> : null))}
          </View>
          {typing ? (
            <TextInput
              autoFocus
              value={typing.text}
              onChangeText={(text) => setTyping({ ...typing, text })}
              onSubmitEditing={placeNote}
              placeholder="Type a note"
              placeholderTextColor={c.inkMuted}
              returnKeyType="done"
              accessibilityLabel="Note"
              style={[styles.typing, { top: typing.y - 18, left: Math.max(0, typing.x - 8), borderColor: ink, color: color.light.ink, backgroundColor: color.light.surface }]}
            />
          ) : null}
        </View>
      </View>

      {/* Several pictures: pick which one to mark up. */}
      {page === 'Photo' && pictures.length > 1 ? (
        <View style={styles.strip}>
          {pictures.map((uri, i) => (
            <Pressable
              key={uri}
              accessibilityRole="button"
              accessibilityLabel={`Picture ${i + 1} of ${pictures.length}`}
              aria-selected={i === shown}
              onPress={() => setShown(i)}
              style={[styles.thumb, { borderColor: i === shown ? c.accent : 'transparent' }]}>
              <Image source={{ uri }} style={styles.thumbImg} />
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={[styles.tools, { backgroundColor: c.surface }]}>
        <View style={styles.toolRow}>
          {(['Marker', 'Text', 'Arrow'] as const).map((t) => (
            <Tool
              key={t}
              label={t}
              on={tool === t}
              onPress={() => {
                if (typing) placeNote();
                setTool(t);
              }}
            />
          ))}
          <Tool label="Eraser" onPress={() => setStrokes(() => [])} />
          <Tool label="Undo" onPress={() => setStrokes((s) => s.slice(0, -1))} />
        </View>
        <View style={styles.toolRow}>
          {swatches.map((s, i) => (
            <Pressable
              key={s}
              accessibilityRole="button"
              accessibilityLabel={`${swatchNames[i]} ink`}
              aria-selected={ink === s}
              onPress={() => setInk(s)}
              style={[styles.swatch, { backgroundColor: s, borderColor: ink === s ? c.ink : 'transparent' }]}
            />
          ))}
        </View>
        <Txt variant="caption" color="inkMuted">
          Works with a finger, or a stylus on a tablet. Your marks are saved with the picture.
        </Txt>
      </View>
    </SafeAreaView>
  );
}

/** A straight line from `a` to `b` with an arrowhead at `b`, as an SVG path. */
function arrow(a: { x: number; y: number }, b: { x: number; y: number }) {
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const head = (turn: number) => {
    const t = angle + Math.PI - turn;
    return `${(b.x + 18 * Math.cos(t)).toFixed(1)} ${(b.y + 18 * Math.sin(t)).toFixed(1)}`;
  };
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)} M${head(0.5)} L${b.x.toFixed(1)} ${b.y.toFixed(1)} L${head(-0.5)}`;
}

function Label({ text, color, style }: { text: string; color: string; style: object }) {
  const { c } = useTheme();
  return (
    <View pointerEvents="none" style={[styles.label, { backgroundColor: color }, style]}>
      {/* Dark words on the light inks (white, chartreuse), white words on the rest. */}
      <Txt variant="caption" style={{ color: color === palette.white || color === palette.chartreuse ? palette.graphite : c.onAccent }}>
        {text}
      </Txt>
    </View>
  );
}

function Tool({ label, on, disabled, onPress }: { label: string; on?: boolean; disabled?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={disabled ? 'Not built yet' : undefined}
      aria-disabled={!!disabled}
      aria-selected={!!on}
      disabled={disabled}
      onPress={onPress}
      style={styles.tool}>
      <Txt variant="caption" color={disabled ? 'inkDisabled' : on ? 'accent' : 'ink'}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: screenMargin, paddingVertical: space[12] },
  switch: { flexDirection: 'row', alignSelf: 'center', gap: 4, padding: 4, borderRadius: radius.medium },
  switchBtn: { paddingHorizontal: space[16], paddingVertical: space[8], borderRadius: radius.small },
  canvasWrap: { flex: 1, padding: screenMargin, alignItems: 'center' },
  canvas: { flex: 1, width: '100%', maxWidth: 440, borderRadius: radius.large, overflow: 'hidden' },
  label: { position: 'absolute', paddingHorizontal: space[8], paddingVertical: 4, borderRadius: radius.small },
  tools: { padding: screenMargin, gap: space[12] },
  toolRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  tool: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  strip: { flexDirection: 'row', justifyContent: 'center', gap: space[8], paddingBottom: space[8] },
  thumb: { borderWidth: 3, borderRadius: radius.medium, overflow: 'hidden' },
  thumbImg: { width: 48, height: 48 },
  typing: { position: 'absolute', minWidth: 140, maxWidth: 240, paddingHorizontal: space[8], paddingVertical: 6, borderRadius: radius.small, borderWidth: 2, fontSize: 14 },
  swatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 3 },
});
