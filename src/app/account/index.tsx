import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ListRow, TextLink } from '@/components/app/blocks';
import { Txt, useAppearance } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { useMyFitModels } from '@/lib/my-fit-models';
import { supabase } from '@/lib/supabase';

const APPEARANCE = { light: 'Light', dark: 'Dark', system: 'Match my phone' };

/** Signs out of Supabase, so the next person can log in, then goes back to the start. */
async function logOut() {
  await supabase.auth.signOut().catch(() => {});
  router.replace('/onboarding');
}

/** AC1 · Account. */
export default function AccountScreen() {
  const { pref } = useAppearance();
  const { models: fitModels } = useMyFitModels();
  return (
    <AppScreen title="Account" tab="profile">
      <View style={styles.head}>
        <Avatar person="marisol" size={56} />
        <View>
          <Txt variant="headingSmall">Marisol M.</Txt>
          <Txt variant="caption" color="inkMuted">
            marisol.m@email.com
          </Txt>
        </View>
      </View>
      <View>
        <ListRow label="Appearance" value={APPEARANCE[pref]} href="/account/appearance" />
        <ListRow label="Account details" href="/account/details" />
        <ListRow label="Your fit models" value={String(fitModels.length)} href="/fit-models" />
        <ListRow label="Payment methods" value="Visa ••4417" href="/account/payment" />
        <ListRow label="Payouts" value="For selling" href="/profile/settings" />
        <ListRow label="Notifications" href="/account/notifications" />
        <ListRow label="Purchases and orders" href="/account/orders" />
        <ListRow label="Saved" value="12" href="/profile/saved" />
        <ListRow label="Help and safety" href="/help" />
      </View>
      <TextLink center label="Log out" tone="alert" onPress={logOut} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
});
