import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { ThemeProvider, Txt, useTheme } from '@/components/ds/theme';
import { color, radius, screenMargin, space } from '@/constants/tokens';
import { photos } from '@/data/hallola';

type Stroke = { d: string; color: string };

/**
 * MU1 · Sketch and mark up. Always dark, like a photo editor. Draw with a finger or a stylus;
 * your marks sit on top of the picture. Text and arrows come later.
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
  const [page, setPage] = useState<'Photo' | 'Blank page'>('Photo');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [live, setLive] = useState('');

  // Plain touch-responder props: re-created each render, so they always see the current ink.
  const draw = {
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: () => true,
    onResponderGrant: (e: GestureResponderEvent) => {
      const { locationX: x, locationY: y } = e.nativeEvent;
      setLive(`M${x.toFixed(1)} ${y.toFixed(1)}`);
    },
    onResponderMove: (e: GestureResponderEvent) => {
      const { locationX: x, locationY: y } = e.nativeEvent;
      setLive((d) => `${d} L${x.toFixed(1)} ${y.toFixed(1)}`);
    },
    onResponderRelease: () => {
      if (live) setStrokes((s) => [...s, { d: live, color: ink }]);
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
        <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={10}>
          <Txt variant="bodyStrong" color="accent">
            Done
          </Txt>
        </Pressable>
      </View>

      <View style={styles.switch}>
        {(['Photo', 'Blank page'] as const).map((p) => (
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
        <View
          style={[styles.canvas, { backgroundColor: page === 'Photo' ? c.surface : c.ink }]}
          accessibilityLabel="Drawing area. Draw with one finger."
          {...draw}>
          {page === 'Photo' ? (
            <Image source={photos.vigilanteSketch} style={StyleSheet.absoluteFill} resizeMode="contain" />
          ) : null}
          <Svg style={StyleSheet.absoluteFill}>
            {strokes.map((s, i) => (
              <Path key={i} d={s.d} stroke={s.color} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {live ? <Path d={live} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
          </Svg>
          {page === 'Photo' ? (
            <>
              <Label text="Built in LED?" color={c.accent} style={{ top: '6%', left: '20%' }} />
              <Label text="Subtle but bold blue accents" color={c.selected} style={{ top: '45%', left: '24%' }} />
              <Label text="Compression shirt" color={c.accent} style={{ top: '62%', left: '28%' }} />
            </>
          ) : null}
        </View>
      </View>

      <View style={[styles.tools, { backgroundColor: c.surface }]}>
        <View style={styles.toolRow}>
          <Tool label="Marker" on />
          <Tool label="Text" disabled />
          <Tool label="Arrow" disabled />
          <Tool label="Eraser" onPress={() => setStrokes([])} />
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

function Label({ text, color, style }: { text: string; color: string; style: object }) {
  const { c } = useTheme();
  return (
    <View pointerEvents="none" style={[styles.label, { backgroundColor: color }, style]}>
      <Txt variant="caption" style={{ color: c.onAccent }}>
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
  swatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 3 },
});
