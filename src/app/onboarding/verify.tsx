import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { TextLink } from '@/components/app/blocks';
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
    <DsScreen topBar={<TopBar title="Verify email" onBack={() => router.back()} />}>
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
          {Array.from({ length: LENGTH }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.box,
                { backgroundColor: c.surface, borderColor: i === code.length ? c.ink : c.border, borderWidth: i === code.length ? borderWidth.strong : borderWidth.default },
              ]}>
              <Txt variant="heading">{code[i] ?? ''}</Txt>
            </View>
          ))}
        </View>
      </View>

      <Button label="Verify" block disabled={code.length < LENGTH} onPress={() => router.replace('/onboarding/interests')} />
      <TextLink
        center
        tone={wait > 0 ? 'inkMuted' : 'accentPressed'}
        underline={false}
        label={wait > 0 ? `Resend code · 0:${String(wait).padStart(2, '0')}` : 'Resend code'}
        onPress={() => (wait > 0 ? undefined : setWait(42))}
      />
      <TextLink center label="Change email" tone="ink" onPress={() => router.back()} />
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  hidden: { ...type.body, position: 'absolute', opacity: 0, width: 1, height: 1 },
  boxes: { flexDirection: 'row', gap: space[8] },
  box: { flex: 1, aspectRatio: 0.85, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
});
