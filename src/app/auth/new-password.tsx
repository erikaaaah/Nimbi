import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { authMessage } from '@/lib/auth-errors';
import { supabase } from '@/lib/supabase';

/** A4 · Set a new password, with the rules ticked off as you type. The reset code signed you in, so this saves it to your account. */
export default function NewPasswordScreen() {
  const [pw, setPw] = useState('');
  const [again, setAgain] = useState('');
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  const rules = [
    { label: 'At least 8 characters', ok: pw.length >= 8 },
    { label: 'One number', ok: /\d/.test(pw) },
    { label: 'Passwords match', ok: pw.length > 0 && pw === again },
  ];
  const save = async () => {
    setProblem(undefined);
    setSaving(true);
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setSaving(false);
      return setProblem('Your reset code has run out. Go back and send a new one.');
    }
    const { error } = await supabase.auth.updateUser({ password: pw });
    setSaving(false);
    if (error) return setProblem(authMessage(error));
    router.replace('/discover');
  };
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
      {problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {problem}
        </Txt>
      ) : null}
      <Button label={saving ? 'Saving…' : 'Save and log in'} block disabled={!rules.every((r) => r.ok) || saving} onPress={save} />
    </DsScreen>
  );
}
