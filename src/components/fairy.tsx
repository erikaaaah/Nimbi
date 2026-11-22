import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing, Type } from '@/constants/theme';

type FairyState = 'resting' | 'awake' | 'asking';

const SIZES: Record<FairyState, number> = { resting: 56, awake: 64, asking: 76 };

/**
 * The studio assistant, floating bottom-right on every studio screen.
 * Wireframe placeholder: tapping cycles resting → awake → asking. The real
 * conversation (voice in, read-aloud out) is wired up in a later build.
 */
export function Fairy() {
  const [state, setState] = useState<FairyState>('resting');
  const size = SIZES[state];
  const next: Record<FairyState, FairyState> = { resting: 'awake', awake: 'asking', asking: 'resting' };

  return (
    <View style={styles.dock} pointerEvents="box-none">
      <Text style={styles.hint}>{state === 'asking' ? 'listening…' : 'breathing · tap to talk'}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Talk to the studio assistant"
        onPress={() => setState(next[state])}
        style={[
          styles.fairy,
          { width: size, height: size, borderRadius: size / 2 },
          state !== 'resting' && styles.raised,
        ]}>
        <Text style={styles.label}>fairy</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    right: Spacing.three,
    bottom: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  hint: { ...Type.small, color: Colors.textSecondary },
  fairy: {
    backgroundColor: Colors.assistant,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 10px rgba(0,0,0,0.18)',
  },
  raised: { boxShadow: '0 10px 24px rgba(0,0,0,0.3)' },
  label: { ...Type.small, color: Colors.text },
});
