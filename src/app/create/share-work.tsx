import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Thumb } from '@/components/app/blocks';
import { TagsField } from '@/components/app/tags-field';
import { Button, Input, Switch } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';

/** P2 · Share work: photos, a title, the story, materials and techniques. */
export default function ShareWorkScreen() {
  const { c } = useTheme();
  const [photos, setPhotos] = useState(0);
  const [title, setTitle] = useState('Space cowboy chest plate');
  const [story, setStory] = useState('Patterned from a cardboard mock-up, heat-formed 10mm EVA, weathered with dry-brushed silver.');
  const [materials, setMaterials] = useState(['EVA foam', 'Contact cement', 'Plasti Dip']);
  const [techniques, setTechniques] = useState(['Heat forming', 'Weathering']);
  const [commission, setCommission] = useState(true);

  return (
    <AppScreen title="Share work" tab="post">
      <View style={styles.photos}>
        {Array.from({ length: photos }).map((_, i) => (
          <Thumb key={i} label={`Photo ${i + 1}`} size={96} />
        ))}
        {photos < 10 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setPhotos(photos + 1)}
            style={[styles.add, { backgroundColor: c.subtle }, photos === 0 && styles.addWide]}>
            <Txt color="inkMuted">{photos === 0 ? '+ Add up to 10 photos' : '+ Add'}</Txt>
          </Pressable>
        ) : null}
      </View>
      <Input label="Title" value={title} onChangeText={setTitle} />
      <Input label="Story (optional)" value={story} onChangeText={setStory} multiline />
      <TagsField label="Materials" value={materials} onChange={setMaterials} placeholder="e.g. Worbla" />
      <TagsField label="Techniques" value={techniques} onChange={setTechniques} placeholder="e.g. Sanding" />
      <Switch label={'Show "Commission something like this"'} value={commission} onValueChange={setCommission} />
      <Button label="Post" block disabled={!title.trim()} onPress={() => router.replace({ pathname: '/create/posted', params: { kind: 'work' } })} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  add: { width: 96, height: 96, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center', padding: space[8] },
  addWide: { width: '100%', height: 160 },
});
