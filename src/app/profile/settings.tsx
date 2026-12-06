import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, ListRow, TextLink } from '@/components/app/blocks';
import { Switch } from '@/components/ds/controls';
import { useMyProfile } from '@/lib/my-profile';
import { supabase } from '@/lib/supabase';

/** Signs out of Supabase, so the next person can log in, then goes back to the start. */
async function logOut() {
  await supabase.auth.signOut().catch(() => {});
  router.replace('/onboarding');
}

/** PR5 · Settings (selling): payouts, pickup and shipping, and safety. */
export default function SellerSettingsScreen() {
  const [publicMeet, setPublicMeet] = useState(true);
  const { profile } = useMyProfile();
  return (
    <AppScreen title="Settings" tab="profile">
      <FieldLabel>Payouts</FieldLabel>
      <View>
        <ListRow label="Bank account" value="Chase ••••4417" href="/account/payment" />
        <ListRow label="Schedule" value="Weekly" />
        <ListRow label="Fee" value="8% on sales and commissions" />
      </View>
      <FieldLabel>Pickup and shipping</FieldLabel>
      <View>
        <ListRow label="Shown area" value={profile.area || 'Not set'} href="/profile/edit" />
        <ListRow label="Your address" value="Only sent to sellers you buy from" href="/account/details" />
        <ListRow label="Ships from" value="Oakland, CA" href="/account/details" />
      </View>
      <FieldLabel>Safety</FieldLabel>
      <Switch label="Meet in public for swaps" value={publicMeet} onValueChange={setPublicMeet} />
      <View>
        <ListRow label="Blocked makers" value="0" />
        <ListRow label="Community guidelines" href="/help/guidelines" />
      </View>
      <TextLink center label="Log out" tone="alert" onPress={logOut} />
    </AppScreen>
  );
}
