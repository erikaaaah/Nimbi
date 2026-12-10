import * as Clipboard from 'expo-clipboard';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ChipChoice, FieldLabel, TextLink, toggle } from '@/components/app/blocks';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { GOALS, STYLES } from '@/components/app/onboarding';
import { PhotoAdjuster, ProfilePhoto } from '@/components/app/profile-photo';
import { TagsField } from '@/components/app/tags-field';
import { Button, Input } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { handleFromText, type MyProfile, SOCIAL_APPS, saveProfile, type Socials, useMyProfile } from '@/lib/my-profile';

const SECTIONS = ['Work', 'Projects', 'Collection', 'Shop', 'Tools I use', 'Reviews'];

/** PR7 · Edit profile: name, studio, bio, skills, what shows on your profile, and socials. */
export default function EditProfileScreen() {
  const { signedIn, profile } = useMyProfile();
  // Signed out, this is the Sam demo; signed in, it's what you entered.
  if (signedIn === null) return <AppScreen title="Edit profile" tab="profile">{null}</AppScreen>;
  return <EditProfileForm key={String(signedIn)} initial={signedIn ? profile : SAM} signedIn={signedIn} />;
}

const SAM: MyProfile = {
  name: 'Sam Ortega',
  studio: 'Ortega Props',
  bio: 'Foam armor and props for cosplay and theater. I love a weird brief.',
  skills: ['Heat forming', 'Weathering', 'Sealing'],
  socials: { Instagram: '@ortegaprops' },
};

function EditProfileForm({ initial, signedIn }: { initial: MyProfile; signedIn: boolean }) {
  const [name, setName] = useState(initial.name ?? '');
  const [studio, setStudio] = useState(initial.studio ?? '');
  const [bio, setBio] = useState(initial.bio ?? '');
  const [area, setArea] = useState(initial.area ?? '');
  const [skills, setSkills] = useState(initial.skills ?? []);
  const [likes, setLikes] = useState(initial.styles ?? []);
  const [goals, setGoals] = useState(initial.goals ?? []);
  const [photo, setPhoto] = useState(initial.photo);
  const [crop, setCrop] = useState(initial.photoCrop);
  const [adjusting, setAdjusting] = useState(false);
  const [show, setShow] = useState(SECTIONS);
  const [socials, setSocials] = useState({ Instagram: '', TikTok: '', YouTube: '', Pinterest: '', ...initial.socials });
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | undefined>();
  // "Find mine" opens the app (or site) so you can copy your profile link; "Paste" turns
  // that link into your handle. No account connection needed.
  const [socialNote, setSocialNote] = useState<Partial<Record<keyof Socials, string>>>({});
  const findMine = (k: keyof Socials) => {
    Linking.openURL(SOCIAL_APPS[k].app).catch(() => Linking.openURL(SOCIAL_APPS[k].web).catch(() => {}));
  };
  const pasteHandle = async (k: keyof Socials) => {
    const text = await Clipboard.getStringAsync().catch(() => '');
    const handle = handleFromText(k, text ?? '');
    if (!handle) {
      return setSocialNote({ ...socialNote, [k]: `Nothing to paste. In ${k}, tap Share profile, then Copy link, and come back.` });
    }
    setSocials({ ...socials, [k]: handle });
    setSocialNote({ ...socialNote, [k]: undefined });
  };
  const hints: Record<keyof typeof socials, string> = {
    Instagram: 'Add your handle',
    TikTok: 'Add your handle',
    YouTube: 'Add your channel',
    Pinterest: 'Add your profile',
  };

  // "Add a photo" asks where from, like onboarding: the camera or your photo library.
  // "Use my location": fills Area from where the phone is, the same way onboarding does.
  // Only the neighborhood and city are kept, never coordinates or an address.
  const [locating, setLocating] = useState(false);
  const [areaNote, setAreaNote] = useState<string | undefined>();
  const fillAreaFromLocation = async () => {
    setLocating(true);
    setAreaNote(undefined);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return setAreaNote('Location is off for Hallola. You can type your area instead, or turn it on in Settings.');
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
      const [place] = await Location.reverseGeocodeAsync(pos.coords);
      const found = [place?.district ?? place?.subregion, place?.city, place?.region].filter(Boolean).join(', ');
      if (!found) return setAreaNote('Couldn’t work out your area. Type it in instead.');
      setArea(found);
    } catch {
      setAreaNote('Couldn’t find your location. Type your area instead.');
    } finally {
      setLocating(false);
    }
  };
  // "Add a photo" asks where from, like onboarding: the in-app camera or your photo library.
  const picker = usePhotoPicker({
    title: 'Profile photo',
    selfie: true,
    onPicked: (uris) => {
      setPhoto(uris[0]);
      setCrop(undefined);
    },
  });

  const save = async () => {
    if (!signedIn) return router.back();
    setSaving(true);
    setProblem(undefined);
    const result = await saveProfile({ name: name.trim(), studio: studio.trim(), bio: bio.trim(), area: area.trim(), skills, styles: likes, goals, photo, photoCrop: crop, socials });
    setSaving(false);
    if (result.ok) router.back();
    else setProblem(result.message);
  };

  return (
    <AppScreen title="Edit profile" tab="profile">
      <View style={styles.photo}>
        {photo ? (
          <ProfilePhoto uri={photo} crop={crop} size={72} />
        ) : (
          <Avatar name={name || '?'} size={72} />
        )}
        <View style={styles.photoLinks}>
          {photo ? <TextLink label="Adjust photo" underline={false} onPress={() => setAdjusting(true)} /> : null}
          <TextLink label={photo ? 'Change photo' : 'Add a photo'} underline={false} onPress={picker.open} />
        </View>
      </View>
      {picker.ui}
      <Input label="Display name" value={name} onChangeText={setName} />
      <Input label="Studio name (optional)" value={studio} onChangeText={setStudio} />
      <Input label="Bio" value={bio} onChangeText={setBio} multiline />
      {/* Filled from the area chosen in onboarding (saved to your account); blank if you skipped it. */}
      <Input label="Area (optional)" value={area} onChangeText={setArea} />
      <TextLink label={locating ? 'Finding your area…' : 'Use my location'} underline={false} onPress={locating ? undefined : fillAreaFromLocation} />
      {areaNote ? (
        <Txt variant="caption" color="inkMuted">
          {areaNote}
        </Txt>
      ) : null}
      <TagsField label="Skills · also added when you tag your work" value={skills} onChange={setSkills} />

      <FieldLabel>{"Styles you're into"}</FieldLabel>
      {/* Tiles from onboarding, plus anything you typed there. */}
      <ChipChoice
        options={[...STYLES.map((t) => t.title), ...likes.filter((l) => !STYLES.some((t) => t.title === l))]}
        value={likes}
        multi
        onChange={(o) => setLikes(toggle(likes, o))}
      />
      <FieldLabel>{"What you'd like to do"}</FieldLabel>
      <ChipChoice options={GOALS.map((g) => g.title)} value={goals} multi onChange={(o) => setGoals(toggle(goals, o))} />
      <Txt variant="caption" color="inkMuted">
        Your For you feed on Discover follows these and your skills.
      </Txt>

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
      <Txt variant="caption" color="inkMuted">
        {"Don't remember a handle? Tap Find mine, copy your profile link there (Share profile, then Copy link), and come back to tap Paste."}
      </Txt>
      {(Object.keys(socials) as (keyof typeof socials)[]).map((k) => (
        <View key={k} style={styles.social}>
          <Input
            label={k}
            placeholder={hints[k]}
            value={socials[k]}
            onChangeText={(v) => setSocials({ ...socials, [k]: v })}
            inputProps={{ autoCapitalize: 'none', autoCorrect: false }}
          />
          <View style={styles.socialActions}>
            <TextLink label="Find mine ↗" underline={false} onPress={() => findMine(k)} />
            <TextLink label="Paste" underline={false} onPress={() => pasteHandle(k)} />
          </View>
          {socialNote[k] ? (
            <Txt variant="caption" color="inkMuted">
              {socialNote[k]}
            </Txt>
          ) : null}
        </View>
      ))}
      {problem ? (
        <Txt variant="caption" color="alert">
          {problem}
        </Txt>
      ) : null}
      <Button label={saving ? 'Saving…' : 'Save'} block disabled={!name.trim() || saving} onPress={save} />
      {photo ? (
        <PhotoAdjuster
          uri={photo}
          initial={crop}
          visible={adjusting}
          onCancel={() => setAdjusting(false)}
          onDone={(next) => {
            setCrop(next);
            setAdjusting(false);
          }}
        />
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  photo: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  photoLinks: { gap: space[8] },
  social: { gap: space[8] },
  socialActions: { flexDirection: 'row', gap: space[24] },
});
