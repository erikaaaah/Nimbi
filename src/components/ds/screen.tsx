import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { screenMargin, space } from '@/constants/tokens';

import { useTheme } from './theme';

/** Phone-width column, centred on tablets and in the browser. */
const MAX_WIDTH = 480;

/**
 * A Carnival screen: background fill, safe areas, an optional top bar, and a scrolling
 * column with the 20 px screen margin. `background` sits behind everything (a texture or pattern).
 */
export function DsScreen({
  topBar,
  background,
  barTone = 'background',
  fill,
  children,
}: {
  /** Let the column fill the screen, so a spacer can push buttons to the bottom. */
  fill?: boolean;
  topBar?: ReactNode;
  /** Fill behind the top bar; match it to the TopBar's tone. */
  barTone?: 'background' | 'subtle';
  background?: ReactNode;
  children: ReactNode;
}) {
  const { c } = useTheme();
  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: c.background }]} edges={['top', 'left', 'right', 'bottom']}>
      {background}
      {topBar ? (
        <View style={{ backgroundColor: c[barTone] }}>
          <View style={styles.bar}>{topBar}</View>
        </View>
      ) : null}
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.column, fill && styles.fill]}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  scroll: { flexGrow: 1, alignItems: 'center', paddingBottom: space[32] },
  column: { width: '100%', maxWidth: MAX_WIDTH, paddingHorizontal: screenMargin, paddingTop: space[16], gap: space[16] },
});
