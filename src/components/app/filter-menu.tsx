import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/ds/controls';
import { useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';

import { CheckRow, FilterChip, TextLink, toggle } from './blocks';

type Box = { x: number; y: number; width: number; height: number };

const MENU_WIDTH = 300;
const EDGE = 16;
const FOOTER = 72;

/**
 * A filter chip that opens a pick-any menu right where you tapped it (Figma D3fa · Theme,
 * D3fb · Craft): the choices with checkboxes, then Clear and Done. Picks are drafts until Done.
 */
export function FilterMenuChip({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState<Box | null>(null);
  const [draft, setDraft] = useState<string[]>(value);

  const open = () => {
    setDraft(value);
    ref.current?.measureInWindow((x: number, y: number, width: number, height: number) => setAnchor({ x, y, width, height }));
  };

  return (
    <>
      <View ref={ref} collapsable={false}>
        <FilterChip label={label} count={value.length} onPress={open} />
      </View>
      <FilterMenu
        anchor={anchor}
        label={label}
        onClose={() => setAnchor(null)}
        onClear={() => setDraft([])}
        onDone={() => {
          onChange(draft);
          setAnchor(null);
        }}>
        {options.map((o) => (
          <CheckRow key={o} label={o} checked={draft.includes(o)} onPress={() => setDraft(toggle(draft, o))} />
        ))}
      </FilterMenu>
    </>
  );
}

/** The floating menu itself: under the chip, kept on screen, scrolling when the list is long. */
function FilterMenu({
  anchor,
  label,
  onClose,
  onClear,
  onDone,
  children,
}: {
  anchor: Box | null;
  label: string;
  onClose: () => void;
  onClear: () => void;
  onDone: () => void;
  children: ReactNode;
}) {
  const { c } = useTheme();
  const win = useWindowDimensions();
  if (!anchor) return null;

  const width = Math.min(MENU_WIDTH, win.width - EDGE * 2);
  // Start at the chip's left edge, but slide left so the menu never runs off the right side.
  const left = Math.max(EDGE, Math.min(anchor.x, win.width - width - EDGE));
  // Open below the chip when there's room; on a short screen it starts higher and scrolls.
  const maxHeight = Math.min(600, win.height - EDGE * 2 - 80);
  const below = anchor.y + anchor.height + space[4];
  const top = Math.max(EDGE + 40, Math.min(below, win.height - maxHeight - EDGE - 80));

  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Close ${label}`} onPress={onClose} style={styles.backdrop} />
      <View
        accessibilityViewIsModal
        accessibilityLabel={label}
        style={[
          styles.menu,
          { top, left, width, maxHeight, backgroundColor: c.surface, borderColor: c.border, boxShadow: `0 8px 24px ${c.border}` },
        ]}>
        <ScrollView style={{ maxHeight: maxHeight - FOOTER }} contentContainerStyle={styles.list}>
          {children}
        </ScrollView>
        <View style={[styles.footer, { borderTopColor: c.border }]}>
          <TextLink label="Clear" underline={false} onPress={onClear} />
          <View style={styles.flex} />
          <Button label="Done" onPress={onDone} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  menu: { position: 'absolute', borderRadius: radius.large, borderWidth: borderWidth.default, overflow: 'hidden' },
  list: { paddingHorizontal: space[16], paddingVertical: space[8] },
  footer: { flexDirection: 'row', alignItems: 'center', minHeight: FOOTER, paddingHorizontal: space[16], borderTopWidth: borderWidth.default },
});
