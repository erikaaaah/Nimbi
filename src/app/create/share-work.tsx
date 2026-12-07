import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Thumb } from '@/components/app/blocks';
import { SEAM_TINT, SeamPanel } from '@/components/app/stitch';
import { Texture } from '@/components/ds/art';
import { TagsField } from '@/components/app/tags-field';
import { Button, Input, Switch } from '@/components/ds/controls';
import { SewingPin } from '@/components/ds/sewing-pin';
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
    <AppScreen title="Share work" background={<Texture name="linenPale" flat tint={SEAM_TINT.top} style={StyleSheet.absoluteFill} />}>
      <View style={styles.photos}>
        {photos.map((uri, i) => (
          <View key={uri}>
            <Thumb image={{ uri }} label={`Photo ${i + 1} you added`} size={96} />
            {/* The first photo is pinned to the board. */}
            {i === 0 ? <SewingPin size={60} angle={0} style={styles.pinSmall} /> : null}
          </View>
        ))}
        {photos.length < 10 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={photos.length === 0 ? 'Add up to 10 photos' : 'Add more photos'}
            onPress={pickPhotos}
            style={[styles.add, { backgroundColor: c.subtle }, photos.length === 0 && styles.addWide]}>
            <Txt color="inkMuted">{photos.length === 0 ? '+ Add up to 10 photos' : '+ Add'}</Txt>
            {/* Before any photos, the empty box carries the screen's one pin, level along its top edge. */}
            {photos.length === 0 ? <SewingPin size={72} angle={0} style={styles.pin} /> : null}
          </Pressable>
        ) : null}
      </View>
      <Input label="Title" value={title} onChangeText={setTitle} />
      <Input label="Story (optional)" value={story} onChangeText={setStory} multiline />
      {/* Two fabrics: what it is on Paper, how you made it on Linen, sewn together by the seam. */}
      <SeamPanel>
      <Txt variant="bodyStrong" accessibilityRole="header">
        How it was made
      </Txt>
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
      </SeamPanel>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  pin: { position: 'absolute', top: -2, right: space[12] },
  pinSmall: { position: 'absolute', top: -6, right: -4 },
  add: { width: 96, height: 96, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center', padding: space[8] },
  addWide: { width: '100%', height: 160 },
});
