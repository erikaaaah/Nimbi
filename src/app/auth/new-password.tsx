import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';

/** A4 · Set a new password, with the rules ticked off as you type. */
export default function NewPasswordScreen() {
  const [pw, setPw] = useState('');
  const [again, setAgain] = useState('');
  const rules = [
    { label: 'At least 8 characters', ok: pw.length >= 8 },
    { label: 'One number', ok: /\d/.test(pw) },
    { label: 'Passwords match', ok: pw.length > 0 && pw === again },
  ];
  return (
    <DsScreen topBar={<TopBar title="New password" onBack={() => router.back()} />}>
      <Txt variant="heading" accessibilityRole="header">
        Set a new password
      </Txt>
      <Input label="New password" value={pw} onChangeText={setPw} inputProps={{ secureTextEntry: true, autoComplete: 'new-password', textContentType: 'newPassword' }} />
      <Input label="Confirm password" value={again} onChangeText={setAgain} inputProps={{ secureTextEntry: true, autoComplete: 'new-password', textContentType: 'newPassword' }} />
      <View accessibilityRole="list">
        {rules.map((r) => (
          <Txt key={r.label} variant="caption" color={r.ok ? 'ink' : 'inkMuted'} accessibilityLabel={`${r.label}: ${r.ok ? 'done' : 'not yet'}`}>
            {`${r.ok ? '✓' : '○'} ${r.label}`}
          </Txt>
        ))}
      </View>
      <Button label="Save and log in" block disabled={!rules.every((r) => r.ok)} onPress={() => router.replace('/discover')} />
      <Txt variant="caption" color="inkMuted">
        {"You'll be logged out on your other devices."}
      </Txt>
    </DsScreen>
  );
}
