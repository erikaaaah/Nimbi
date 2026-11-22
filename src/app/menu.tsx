import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Small } from '@/components/ui';
import { Colors, MaxContentWidth, Spacing, Type } from '@/constants/theme';
import { menuItems } from '@/data/mock';

/** 02c · Menu, opened from the top bar of every screen. Items without a screen yet are disabled. */
export default function MenuScreen() {
  const go = (href: Href) => {
    router.back();
    router.navigate(href);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.column}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={12}>
            <Small>Close</Small>
          </Pressable>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Menu
          </Text>
        </View>
        {menuItems.map((item) => {
          const href = 'href' in item ? (item.href as Href) : undefined;
          return (
            <Pressable
              key={item.name}
              accessibilityRole="link"
              accessibilityState={{ disabled: !href }}
              disabled={!href}
              onPress={href ? () => go(href) : undefined}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, !href && styles.muted]}>{item.name}</Text>
                <Small>{href ? item.hint : `${item.hint} · coming soon`}</Small>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background, alignItems: 'center' },
  column: { width: '100%', maxWidth: MaxContentWidth },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    minHeight: 52,
    borderBottomWidth: 1,
    borderColor: Colors.borderSoft,
  },
  headerTitle: { ...Type.label, color: Colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderColor: Colors.borderSoft,
  },
  pressed: { backgroundColor: Colors.surface },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { ...Type.label, color: Colors.text },
  muted: { color: Colors.textMuted },
  chevron: { fontSize: 22, color: Colors.textMuted },
});
