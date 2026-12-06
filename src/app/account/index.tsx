import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ListRow, TextLink } from '@/components/app/blocks';
import { Txt, useAppearance } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { ProfilePhoto } from '@/components/app/profile-photo';
import { useMyFitModels } from '@/lib/my-fit-models';
import { useMyProfile } from '@/lib/my-profile';
import { supabase } from '@/lib/supabase';

const APPEARANCE = { light: 'Light', dark: 'Dark', system: 'Match my phone' };

/** Signs out of Supabase, so the next person can log in, then goes back to the start. */
async function logOut() {
  await supabase.auth.signOut().catch(() => {});
  router.replace('/onboarding');
}

/** AC1 · Account. Logged in, it's yours; logged out, Marisol's demo account from Figma. */
export default function AccountScreen() {
  const { pref } = useAppearance();
  const { models: fitModels } = useMyFitModels();
  const { signedIn, profile, email } = useMyProfile();
  const demo = signedIn === false;
  const name = demo ? 'Marisol M.' : profile.name || email?.split('@')[0] || 'Your account';
  return (
    <AppScreen title="Account" tab="profile">
      <View style={styles.head}>
        {demo ? (
          <Avatar person="marisol" size={56} />
        ) : profile.photo ? (
          <ProfilePhoto uri={profile.photo} crop={profile.photoCrop} size={56} />
        ) : (
          <Avatar name={name} size={56} />
        )}
        <View style={styles.flex}>
          <Txt variant="headingSmall">{name}</Txt>
          <Txt variant="caption" color="inkMuted">
            {demo ? 'marisol.m@email.com' : (email ?? '')}
          </Txt>
        </View>
      </View>
      <View>
        <ListRow label="Appearance" value={APPEARANCE[pref]} href="/account/appearance" />
        <ListRow label="Account details" href="/account/details" />
        <ListRow label="Your fit models" value={String(fitModels.length)} href="/fit-models" />
        <ListRow label="Payment methods" value={demo ? 'Visa ••4417' : undefined} href="/account/payment" />
        <ListRow label="Payouts" value="For selling" href="/profile/settings" />
        <ListRow label="Notifications" href="/account/notifications" />
        <ListRow label="Purchases and orders" href="/account/orders" />
        <ListRow label="Saved" value={demo ? '12' : undefined} href="/profile/saved" />
        <ListRow label="Help and safety" href="/help" />
      </View>
      {demo ? (
        <TextLink center label="Log in or create an account" onPress={() => router.replace('/onboarding')} />
      ) : (
        <TextLink center label="Log out" tone="alert" onPress={logOut} />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  flex: { flex: 1 },
});
