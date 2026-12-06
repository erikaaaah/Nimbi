import { router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ChipChoice, FieldLabel, TextLink, toggle } from '@/components/app/blocks';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { TagsField } from '@/components/app/tags-field';
import { Button, Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const SECTIONS = ['Work', 'Projects', 'Collection', 'Shop', 'Tools I use', 'Reviews'];

/** PR7 · Edit profile: name, studio, bio, skills, what shows on your profile, and socials. */
export default function EditProfileScreen() {
  const { c } = useTheme();
  const [photo, setPhoto] = useState<string | null>(null);
  const picker = usePhotoPicker({ title: 'Profile photo', selfie: true, onPicked: (uris) => setPhoto(uris[0]) });
  const [name, setName] = useState('Sam Ortega');
  const [studio, setStudio] = useState('Ortega Props');
  const [bio, setBio] = useState('Foam armor and props for cosplay and theater. I love a weird brief.');
  const [skills, setSkills] = useState(['Heat forming', 'Weathering', 'Sealing']);
  const [show, setShow] = useState(SECTIONS);
  const [socials, setSocials] = useState({ Instagram: '@ortegaprops', TikTok: '', YouTube: '', Pinterest: '' });
  const hints: Record<keyof typeof socials, string> = {
    Instagram: 'Add your handle',
    TikTok: 'Add your handle',
    YouTube: 'Add your channel',
    Pinterest: 'Add your profile',
  };

  return (
    <AppScreen title="Edit profile" tab="profile">
      <View style={styles.photo}>
        {photo ? (
          <View style={[styles.ring, { borderColor: c.ink }]}>
            <Image source={{ uri: photo }} style={styles.picked} accessibilityLabel="Your new profile photo" />
          </View>
        ) : (
          <Avatar person="sam" size={72} />
        )}
        <TextLink label="Change photo" underline={false} onPress={picker.open} />
      </View>
      {picker.ui}
      <Input label="Display name" value={name} onChangeText={setName} />
      <Input label="Studio name (optional)" value={studio} onChangeText={setStudio} />
      <Input label="Bio" value={bio} onChangeText={setBio} multiline />
      <TagsField label="Skills · also added when you tag your work" value={skills} onChange={setSkills} placeholder="e.g. Sculpting" />

      <FieldLabel>Show on my profile</FieldLabel>
      <ChipChoice
        options={SECTIONS}
        value={show}
        multi
        onChange={(o) => (o === 'Reviews' ? undefined : setShow(toggle(show, o)))}
      />
      <Txt variant="caption" color="inkMuted">
        Reviews always show.
      </Txt>

      <FieldLabel>Your socials</FieldLabel>
      <Txt variant="caption" color="inkMuted">
        Link your social accounts so people can see more of your work. Requests, quotes and payments stay on Hallola, so
        deposits stay protected.
      </Txt>
      {(Object.keys(socials) as (keyof typeof socials)[]).map((k) => (
        <Input
          key={k}
          label={k}
          placeholder={hints[k]}
          value={socials[k]}
          onChangeText={(v) => setSocials({ ...socials, [k]: v })}
          inputProps={{ autoCapitalize: 'none' }}
        />
      ))}
      <Button label="Save" block disabled={!name.trim()} onPress={() => router.back()} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  // The same stitched edge as onboarding (Figma O8i).
  ring: { width: 72, height: 72, borderRadius: 36, borderWidth: 1.5, borderStyle: 'dashed', padding: 3 },
  picked: { width: '100%', height: '100%', borderRadius: 33 },
  photo: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
});
