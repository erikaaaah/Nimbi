import { useRef, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space, type } from '@/constants/tokens';

export const CODE_LENGTH = 6;

/**
 * The 6-digit code Supabase emails (sign-up and password reset). One real field drawn as six
 * boxes, so paste and autofill both work.
 */
export function CodeInput({ value, onChange, error }: { value: string; onChange: (code: string) => void; error?: boolean }) {
  const { c } = useTheme();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <View>
      <TextInput
        ref={input}
        accessibilityLabel="6-digit code"
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, CODE_LENGTH))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={CODE_LENGTH}
        autoFocus
        style={styles.hidden}
      />
      <View style={styles.boxes} onTouchEnd={() => input.current?.focus()}>
        {Array.from({ length: CODE_LENGTH }).map((_, i) => {
          // Filled boxes are outlined in ink, the next one is ringed, and the rest stay faint.
          const filled = i < value.length;
          const next = i === value.length;
          return (
            <View
              key={i}
              style={[
                styles.box,
                {
                  backgroundColor: c.surface,
                  borderColor: error ? c.alert : filled || next ? c.ink : c.border,
                  borderWidth: next ? borderWidth.strong : borderWidth.default,
                },
              ]}>
              <Txt style={styles.digit}>{value[i] ?? ''}</Txt>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { ...type.body, position: 'absolute', opacity: 0, width: 1, height: 1 },
  boxes: { flexDirection: 'row', gap: space[8] },
  // Figma: 48 × 56 boxes, left-aligned, digits in 24 px DM Sans regular.
  box: { width: 48, height: 56, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
  digit: { ...type.body, fontSize: 24, lineHeight: 30 },
});
