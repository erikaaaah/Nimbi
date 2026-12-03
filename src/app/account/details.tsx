import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, ListRow, TextLink, notYet } from '@/components/app/blocks';
import { Button, Input, Switch } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** AC2 · Account details. */
export default function AccountDetailsScreen() {
  const [name, setName] = useState('Marisol M.');
  const [email, setEmail] = useState('marisol.m@email.com');
  const [phone, setPhone] = useState('(510) 555-0142');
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
      <Button label="Save" block onPress={() => router.back()} />
      <TextLink center label="Delete account" tone="alert" onPress={() => notYet('Deleting an account')} />
      <Txt variant="caption" color="inkMuted">
        Deleting removes your profile, projects and fit models. Open deals have to finish first.
      </Txt>
    </AppScreen>
  );
}
