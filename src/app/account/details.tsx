import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, ListRow, TextLink, notYet } from '@/components/app/blocks';
import { Button, Input, Switch } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { saveProfile, useMyProfile } from '@/lib/my-profile';
import { supabase } from '@/lib/supabase';

/** AC2 · Account details. */
export default function AccountDetailsScreen() {
  const me = useMyProfile();
  const demo = me.signedIn === false;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState<string | undefined>();
  // Logged in: your own name and login email. Logged out: Marisol's demo details.
  // Refilled whenever who's signed in changes; done during render rather than in an effect.
  const [filledFor, setFilledFor] = useState<string | null>(null);
  const who = `${me.signedIn}|${me.email ?? ''}`;
  if (me.signedIn !== null && filledFor !== who) {
    setFilledFor(who);
    setName(demo ? 'Marisol M.' : (me.profile.name ?? ''));
    setEmail(demo ? 'marisol.m@email.com' : (me.email ?? ''));
    setPhone(demo ? '(510) 555-0142' : '');
  }
  const save = async () => {
    if (demo) return router.back();
    await saveProfile({ name: name.trim() });
    if (email.trim() && email.trim() !== me.email) {
      const { error } = await supabase.auth.updateUser({ email: email.trim() });
      if (error) return setNote(error.message);
      return setNote('Check your new email for a link to confirm the change.');
    }
    router.back();
  };
  const [twoStep, setTwoStep] = useState(false);
  return (
    <AppScreen title="Account details" tab="profile">
      <Input label="Name" value={name} onChangeText={setName} inputProps={{ autoComplete: 'name' }} />
      <Input label="Email" value={email} onChangeText={setEmail} inputProps={{ keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email' }} />
      <Input
        label="Phone"
        value={phone}
        onChangeText={setPhone}
        helper="Only used for delivery and security codes."
        inputProps={{ keyboardType: 'phone-pad', autoComplete: 'tel' }}
      />
      <FieldLabel>Security</FieldLabel>
      <View>
        <ListRow label="Change password" href="/auth/reset-password" />
      </View>
      <Switch label="Two-step verification" value={twoStep} onValueChange={setTwoStep} />
      {note ? (
        <Txt variant="caption" color="inkMuted">
          {note}
        </Txt>
      ) : null}
      <Button label="Save" block onPress={save} />
      <TextLink center label="Delete account" tone="alert" onPress={() => notYet('Deleting an account')} />
      <Txt variant="caption" color="inkMuted">
        Deleting removes your profile, projects and fit models. Open deals have to finish first.
      </Txt>
    </AppScreen>
  );
}
