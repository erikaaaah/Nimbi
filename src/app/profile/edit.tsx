import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ChipChoice, FieldLabel, TextLink, toggle, notYet } from '@/components/app/blocks';
import { TagsField } from '@/components/app/tags-field';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

const SECTIONS = ['Work', 'Projects', 'Collection', 'Shop', 'Tools I use', 'Reviews'];

/** PR7 · Edit profile: name, studio, bio, skills, what shows on your profile, and socials. */
export default function EditProfileScreen() {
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
        <Avatar person="sam" size={72} />
        <TextLink label="Change photo" underline={false} onPress={() => notYet('Changing your photo here')} />
      </View>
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
  photo: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
});
