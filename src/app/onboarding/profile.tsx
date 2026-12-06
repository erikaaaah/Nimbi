import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Avatar, ChoiceCard, FieldLabel, TextLink, Thumb } from '@/components/app/blocks';
import { OnboardingStep } from '@/components/app/onboarding';
import { Sheet } from '@/components/app/sheet';
import { Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { saveProfile } from '@/lib/my-profile';

/** Resolves once a bottom sheet has finished closing (its slide-out takes about 300 ms). */
const sheetClosed = () => new Promise<void>((resolve) => setTimeout(resolve, 400));

/**
 * O8 · Set up your profile: photo (O8b–O8k), studio name, bio, and something you've made
 * (O8f after the O9 flow). The phone's own camera and photo picker do the choosing.
 */
export default function SetUpProfileScreen() {
  const { c } = useTheme();
  const { added } = useLocalSearchParams<{ added?: string }>();
  const [photo, setPhoto] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [studio, setStudio] = useState('');
  const [bio, setBio] = useState('');
  const collection = added ? ['Mask', 'Armor', 'Prop'].slice(0, Math.min(3, Number(added) || 1)) : [];

  const take = async () => {
    setSheet(false);
    await sheetClosed();
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return setProblem('Camera is off for Hallola. You can choose from your photos instead.');
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7, cameraType: ImagePicker.CameraType.front });
    if (!r.canceled) setPhoto(r.assets[0].uri);
  };
  const choose = async () => {
    setSheet(false);
    // iPhone can't open the photo library while the sheet is still sliding away: wait for it.
    await sheetClosed();
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!r.canceled) setPhoto(r.assets[0].uri);
  };

  const finish = () => {
    void saveProfile({ studio: studio.trim(), bio: bio.trim(), ...(photo ? { photo } : {}) });
    router.push('/onboarding/start');
  };

  return (
    <OnboardingStep step="7 of 7" title="Set up your profile" next={finish} nextLabel="Continue" skip={() => router.push('/onboarding/start')}>
      <View style={styles.photoRow}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photo} accessibilityLabel="Your profile photo" />
        ) : (
          <Avatar name="?" size={88} />
        )}
        <TextLink label={photo ? 'Change photo' : 'Add a photo'} underline={false} onPress={() => setSheet(true)} />
      </View>
      {problem ? (
        <Txt variant="caption" color="alert">
          {problem}
        </Txt>
      ) : null}

      <Input label="Studio name" placeholder="Ortega Props" value={studio} onChangeText={setStudio} />
      <Input label="Bio" placeholder="Foam armor and props for cosplay and theater. I love a weird brief." value={bio} onChangeText={setBio} multiline />

      <FieldLabel>{"Add something you've made to your collection (optional)"}</FieldLabel>
      <View style={styles.collection}>
        {collection.map((label, i) => (
          <Thumb key={i} label={label} size={96} />
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add photos of something you've made"
          onPress={() => router.push('/onboarding/add-item')}
          style={[styles.add, { backgroundColor: c.subtle }, collection.length === 0 && styles.addWide]}>
          <Txt variant="headingSmall">+</Txt>
          {collection.length === 0 ? (
            <>
              <Txt variant="bodyStrong">Add photos</Txt>
              <Txt variant="caption" color="inkMuted">
                {"A costume, a prop, anything you've made"}
              </Txt>
            </>
          ) : null}
        </Pressable>
      </View>
      <Txt variant="caption" color="inkMuted">
        Your profile fills in as you go: projects you start, your collection, work you share, things you list and tools you
        use. Nothing else to fill in now.
      </Txt>

      <Sheet visible={sheet} onClose={() => setSheet(false)} title="Profile photo">
        <ChoiceCard title="Take a photo" body="Uses your camera" onPress={take} />
        <ChoiceCard title="Choose from your photos" body="Pick one from your library" onPress={choose} />
        <TextLink center label="Cancel" tone="ink" onPress={() => setSheet(false)} />
      </Sheet>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  photo: { width: 88, height: 88, borderRadius: 44 },
  collection: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8], marginTop: space[8] },
  add: { width: 96, height: 96, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center', padding: space[8] },
  addWide: { width: '100%', height: 140, gap: 2 },
});
