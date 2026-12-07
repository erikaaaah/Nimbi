import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FieldLabel, SelectField } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Txt, useTheme } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** What families can filter out for kids. General is shown to everyone. */
export const CONTENT = [
  { name: 'General', detail: 'Fine for everyone' },
  { name: 'Spooky', detail: 'Skulls, ghosts, creepy masks' },
  { name: 'Gory or graphic', detail: 'Fake blood, wounds, special effects' },
  { name: 'Revealing', detail: 'Corsets, bodysuits, low cuts' },
] as const;

/**
 * "Content: General ▾" for anything people post (a listing, a tutorial), with the note about
 * what kids see. Opens a sheet of the four ratings.
 */
export function ContentField({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <FieldLabel quiet>Content</FieldLabel>
      <SelectField value={value} onPress={() => setOpen(true)} />
      <Txt variant="caption" color="inkMuted">
        Helps families choose what kids see. Spooky, Gory or graphic, and Revealing posts are hidden from kids whose parents filter them.
      </Txt>
      <Sheet visible={open} onClose={() => setOpen(false)} title="Content">
        {CONTENT.map((o) => (
          <Pressable
            key={o.name}
            accessibilityRole="radio"
            accessibilityLabel={`${o.name}. ${o.detail}`}
            accessibilityState={{ checked: value === o.name }}
            onPress={() => {
              onChange(o.name);
              setOpen(false);
            }}
            style={[styles.option, { borderColor: c.border }]}>
            <View style={styles.flex}>
              <Txt variant="bodyStrong">{o.name}</Txt>
              <Txt variant="caption" color="inkMuted">
                {o.detail}
              </Txt>
            </View>
            {value === o.name ? <Txt variant="bodyStrong">✓</Txt> : null}
          </Pressable>
        ))}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  option: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingVertical: space[12], borderBottomWidth: StyleSheet.hairlineWidth },
});
