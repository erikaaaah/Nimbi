import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppScreen, HeaderIcons } from '@/components/app/app-screen';
import { Avatar, Banner, ChipChoice, Thumb } from '@/components/app/blocks';
import { Button, Chip, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const TABS = ['Work', 'Projects · 2', 'Collection', 'Shop · 4', 'Swap · 2', 'Tools · 3', 'Reviews'];
const WORK = ['Armor', 'Workspace', 'Armor', 'Mask', 'Armor', 'Prop'];
const SOCIALS = [
  { label: 'Instagram', url: 'https://instagram.com/ortegaprops' },
  { label: 'TikTok', url: 'https://www.tiktok.com/' },
  { label: 'YouTube', url: 'https://www.youtube.com/' },
];

/** PR1 · Your profile (Figma v3), as a maker (Sam): who you are, what you're open to, and your work. */
export default function ProfileScreen() {
  const [tab, setTab] = useState('Work');
  return (
    <AppScreen
      title="Profile"
      tab="profile"
      home
      right={<HeaderIcons account search={false} />}>
      <Stack.Screen options={{ animation: 'none' }} />
      <View style={styles.head}>
        <Avatar person="sam" size={72} />
        <View style={styles.flex}>
          <Txt variant="headingSmall" accessibilityRole="header">
            Sam Ortega
          </Txt>
          <Txt variant="caption" color="inkMuted">
            Ortega Props · Oakland · Professional
          </Txt>
          <Txt variant="caption">4.3 ★ (11) · 23 deals</Txt>
        </View>
      </View>
      <Txt>Foam armor and props for cosplay and theater. I love a weird brief.</Txt>
      <View style={styles.wrap}>
        {SOCIALS.map((s) => (
          <Chip key={s.label} label={`↗ ${s.label}`} onPress={() => Linking.openURL(s.url)} />
        ))}
      </View>
      <Banner title="Add the tools you use, so makers can find you to collaborate." action="Add tools" onPress={() => router.push('/profile/edit')} />
      <Tag kind="commission" label="Commissions open · 3 slots" />
      <View style={styles.wrap}>
        {['Heat forming', 'Weathering', 'Sealing'].map((s) => (
          <Tag key={s} kind="forSale" label={s} />
        ))}
      </View>
      <View style={styles.row}>
        <Button label="Edit profile" variant="secondary" block style={styles.flex} small onPress={() => router.push('/profile/edit')} />
        <Button label="Your shop" variant="secondary" block style={styles.flex} small onPress={() => router.push('/profile/shop')} />
        <Button label="Fit models" variant="secondary" block style={styles.flex} small onPress={() => router.push('/fit-models')} />
      </View>
      <Button label="+ Share something" variant="secondary" block small onPress={() => router.push('/create')} />
      <ChipChoice
        options={TABS}
        value={tab}
        onChange={(t) => (t === 'Reviews' ? router.push('/profile/reviews') : t.startsWith('Shop') ? router.push('/profile/shop') : setTab(t))}
      />
      <View style={styles.grid}>
        {(tab === 'Work' ? WORK : Array.from({ length: Number(tab.split('· ')[1] ?? 3) }, () => tab.split(' ')[0])).map((label, i) => (
          <View key={i} style={styles.cell}>
            <Thumb label={label} height={110} />
          </View>
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  row: { flexDirection: 'row', gap: space[8] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  cell: { width: '31.5%' },
});
