import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { TextLink } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Button } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space, type } from '@/constants/tokens';

const LENGTH = 6;

/** O2b · Verify your email: a 6-digit code, with resend after a short wait. */
export default function VerifyScreen() {
  const { email = 'marisol.m@email.com' } = useLocalSearchParams<{ email?: string }>();
  const { c } = useTheme();
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(42);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  return (
    <DsScreen
      background={<Texture name="linen" flat style={StyleSheet.absoluteFill} />}
      topBar={<TopBar title="Verify email" onBack={() => router.back()} />}>
      <Txt variant="heading" accessibilityRole="header">
        Check your email
      </Txt>
      <Txt color="inkMuted">{`We sent a 6-digit code to ${email}.`}</Txt>

      {/* One real field, drawn as six boxes, so paste and autofill both work. */}
      <View>
        <TextInput
          ref={input}
          accessibilityLabel="6-digit code"
          value={code}
          onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, LENGTH))}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          maxLength={LENGTH}
          autoFocus
          style={styles.hidden}
        />
        <View style={styles.boxes} onTouchEnd={() => input.current?.focus()}>
          {Array.from({ length: LENGTH }).map((_, i) => {
            // Filled boxes are outlined in ink, the next one is ringed, and the rest stay faint.
            const filled = i < code.length;
            const next = i === code.length;
            return (
              <View
                key={i}
                style={[
                  styles.box,
                  {
                    borderColor: filled || next ? c.ink : c.border,
                    borderWidth: next ? borderWidth.strong : borderWidth.default,
                  },
                ]}>
                <Txt style={styles.digit}>{code[i] ?? ''}</Txt>
              </View>
            );
          })}
        </View>
      </View>

      <Button label="Verify" block disabled={code.length < LENGTH} onPress={() => router.replace('/onboarding/interests')} />
      <View style={styles.links}>
        <TextLink
          center
          label={wait > 0 ? `Resend code · 0:${String(wait).padStart(2, '0')}` : 'Resend code'}
          onPress={() => (wait > 0 ? undefined : setWait(42))}
        />
        <TextLink center label="Change email" onPress={() => router.back()} />
      </View>
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  hidden: { ...type.body, position: 'absolute', opacity: 0, width: 1, height: 1 },
  boxes: { flexDirection: 'row', gap: space[8] },
  // Figma: 48 × 56 boxes, left-aligned, digits in 24 px DM Sans regular.
  box: { width: 48, height: 56, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
  digit: { ...type.body, fontSize: 24, lineHeight: 30 },
  links: { gap: space[32], paddingTop: space[8] },
});
