import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { FieldLabel, Panel, TextLink } from '@/components/app/blocks';
import { OnboardingStep } from '@/components/app/onboarding';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { saveProfile } from '@/lib/my-profile';

/** O8f: the pieces from the add-item flow, until real uploads land. Photos from Figma. */
const PIECES = [
  { photo: require('../../../assets/onboarding/collection-armor.jpg'), label: 'Bounty-hunter armor cosplay' },
  { photo: require('../../../assets/onboarding/collection-backpack.jpg'), label: 'Foam back armor on a dress form' },
  { photo: require('../../../assets/onboarding/collection-swords.jpg'), label: 'Two foam swords, silver and green' },
];

/**
 * O8 · Set up your profile: photo (O8b–O8k), studio name, bio, and something you've made
 * (O8f after the O9 flow). The phone's own camera and photo picker do the choosing.
 */
export default function SetUpProfileScreen() {
  const { c } = useTheme();
  const { added } = useLocalSearchParams<{ added?: string }>();
  const [photo, setPhoto] = useState<string | null>(null);
  const picker = usePhotoPicker({ title: 'Profile photo', selfie: true, onPicked: (uris) => setPhoto(uris[0]) });
  const [studio, setStudio] = useState('');
  const [bio, setBio] = useState('');
  // Four equal squares: sized from the row's width, which holds on web and native alike.
  const [rowWidth, setRowWidth] = useState(0);
  const side = Math.max(0, (rowWidth - space[8] * 3) / 4);
  const tile = { width: side, height: side };
  const collection = added ? PIECES.slice(0, Math.min(3, Number(added) || 1)) : [];

  const finish = () => {
    void saveProfile({ studio: studio.trim(), bio: bio.trim(), ...(photo ? { photo } : {}) });
    router.push('/onboarding/start');
  };

  return (
    <OnboardingStep
      plain
      step="7 of 7"
      title="Set up your profile"
      next={finish}
      nextLabel="Continue"
      skip={() => router.push('/onboarding/start')}
      skipLabel="Skip for now">
      <View style={styles.photoRow}>
        {photo ? (
          // O8i: the photo in a 72 pt circle with a stitched edge.
          <View style={[styles.avatarRing, { borderColor: c.ink }]}>
            <Image source={{ uri: photo }} style={styles.avatar} accessibilityLabel="Your profile photo" />
          </View>
        ) : (
          <View style={[styles.photo, { backgroundColor: c.subtle }]} accessibilityLabel="No profile photo yet" />
        )}
        <TextLink label={photo ? 'Change photo' : 'Add a photo'} underline={false} onPress={picker.open} />
      </View>
      {picker.ui}

      <Input label="Studio name" placeholder="Ortega Props" value={studio} onChangeText={setStudio} />
      <Input label="Bio" placeholder="Foam armor and props for cosplay and theater. I love a weird brief." value={bio} onChangeText={setBio} multiline />

      <FieldLabel>{"Add something you've made to your collection (optional)"}</FieldLabel>
      <View style={styles.collection} onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}>
        {collection.map((p) => (
          <View key={p.label} style={[styles.piece, tile]}>
            <Image source={p.photo} resizeMode="cover" style={styles.fill} accessibilityLabel={p.label} />
          </View>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add photos of something you've made"
          onPress={() => router.push('/onboarding/add-item')}
          style={[styles.add, { borderColor: c.border }, collection.length === 0 ? styles.addWide : tile]}>
          <Txt variant="headingSmall">+</Txt>
          {collection.length === 0 ? (
            <>
              <Txt>Add photos</Txt>
              <Txt color="inkMuted">
                {"A costume, a prop, anything you've made"}
              </Txt>
            </>
          ) : null}
        </Pressable>
      </View>
      <Panel tone="note">
        <Txt>
          Your profile fills in as you go: projects you start, your collection, work you share, things you list and tools you
          use. Nothing else to fill in now.
        </Txt>
      </Panel>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  photo: { width: 88, height: 88, borderRadius: 44 },
  avatarRing: { width: 72, height: 72, borderRadius: 36, borderWidth: 1.5, borderStyle: 'dashed', padding: 3 },
  avatar: { width: '100%', height: '100%', borderRadius: 33 },
  // O8f: three pieces and the add tile, four equal squares in a row.
  collection: { flexDirection: 'row', gap: space[8] },
  piece: { borderRadius: radius.medium, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  add: {
    borderRadius: radius.medium,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space[8],
  },
  addWide: { flex: 1, paddingVertical: space[12], gap: 2 },
});
