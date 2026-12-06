import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Thumb } from '@/components/app/blocks';
import { TagsField } from '@/components/app/tags-field';
import { Button, Input, Switch } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { setLastPost } from '@/lib/last-post';

/** P2 · Share work: photos, a title, the story, materials and techniques. */
export default function ShareWorkScreen() {
  const { c } = useTheme();
  const [photos, setPhotos] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [materials, setMaterials] = useState<string[]>([]);
  const [techniques, setTechniques] = useState<string[]>([]);
  const [commission, setCommission] = useState(true);

  // Opens the phone's own photo library. Hallola only receives the photos picked here.
  const pickPhotos = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 10 - photos.length,
      quality: 0.7,
    });
    if (!r.canceled) setPhotos((prev) => [...prev, ...r.assets.map((a) => a.uri)].slice(0, 10));
  };

  return (
    <AppScreen title="Share work">
      <View style={styles.photos}>
        {photos.map((uri, i) => (
          <Thumb key={uri} image={{ uri }} label={`Photo ${i + 1} you added`} size={96} />
        ))}
        {photos.length < 10 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={photos.length === 0 ? 'Add up to 10 photos' : 'Add more photos'}
            onPress={pickPhotos}
            style={[styles.add, { backgroundColor: c.subtle }, photos.length === 0 && styles.addWide]}>
            <Txt color="inkMuted">{photos.length === 0 ? '+ Add up to 10 photos' : '+ Add'}</Txt>
          </Pressable>
        ) : null}
      </View>
      <Input label="Title" value={title} onChangeText={setTitle} />
      <Input label="Story (optional)" value={story} onChangeText={setStory} multiline />
      <TagsField label="Materials" value={materials} onChange={setMaterials} placeholder="e.g. Worbla" suggestions={['EVA foam', 'Contact cement', 'Plasti Dip']} />
      <TagsField label="Techniques" value={techniques} onChange={setTechniques} placeholder="e.g. Sanding" suggestions={['Heat forming', 'Weathering']} />
      <Switch label={'Show "Commission something like this"'} value={commission} onValueChange={setCommission} />
      <Button
        label="Post"
        block
        disabled={!title.trim()}
        onPress={() => {
          setLastPost({ title: title.trim(), photo: photos[0] });
          router.replace({ pathname: '/create/posted', params: { kind: 'work', fresh: '1' } });
        }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  add: { width: 96, height: 96, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center', padding: space[8] },
  addWide: { width: '100%', height: 160 },
});
