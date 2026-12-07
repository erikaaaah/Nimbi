import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Chip } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space, type } from '@/constants/tokens';

import { FieldLabel, TextLink, toggle } from './blocks';

/**
 * A list of chips you can add to: Materials, Techniques, What you'll need. Tap a chip to
 * remove it; "+ Add" opens a field for a new one.
 * With `suggestions` (Figma O9b, O9d) it's pick-any instead: suggestions show unpicked, a tap
 * picks or unpicks, and the label is the small caps one.
 */
export function TagsField({
  label,
  value,
  onChange,
  placeholder = 'Add one',
  suggestions,
  quiet,
}: {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
  /** The small grey label, for posting forms. */
  quiet?: boolean;
}) {
  const { c } = useTheme();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const add = () => {
    const t = text.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setText('');
    setAdding(false);
  };
  return (
    <View style={styles.wrap}>
      {suggestions ? (
        <Txt variant="label" color="inkMuted">
          {label}
        </Txt>
      ) : (
        <FieldLabel quiet={quiet}>{label}</FieldLabel>
      )}
      <View style={styles.row}>
        {suggestions
          ? [...suggestions, ...value.filter((v) => !suggestions.includes(v))].map((v) => (
              <Chip key={v} label={v} selected={value.includes(v)} onPress={() => onChange(toggle(value, v))} />
            ))
          : value.map((v) => (
              <Chip key={v} label={`${v}  ×`} selected onPress={() => onChange(value.filter((x) => x !== v))} />
            ))}
        {adding ? null : <Chip label="+ Add" onPress={() => setAdding(true)} />}
      </View>
      {adding ? (
        <View style={styles.row}>
          <TextInput
            autoFocus
            accessibilityLabel={`Add to ${label}`}
            placeholder={placeholder}
            placeholderTextColor={c.inkMuted}
            value={text}
            onChangeText={setText}
            onSubmitEditing={add}
            returnKeyType="done"
            style={[type.body, styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: c.border }]}
          />
          <TextLink label="Add" underline={false} onPress={add} />
        </View>
      ) : null}
      {suggestions ? null : (
        <Txt variant="caption" color="inkMuted" accessibilityElementsHidden importantForAccessibility="no">
          {value.length ? 'Tap one to remove it.' : ''}
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space[8] },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8], alignItems: 'center', marginTop: space[4] },
  input: { flex: 1, minHeight: 44, borderWidth: borderWidth.default, borderRadius: radius.medium, paddingHorizontal: space[12] },
});
