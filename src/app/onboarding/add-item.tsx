import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet } from 'react-native';

import { Thumb } from '@/components/app/blocks';
import { TagsField } from '@/components/app/tags-field';
import { Button, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';

/**
 * O9a · Choose photos (the phone's own picker), then O9b · Tell us about it, then where it goes:
 * your collection, the Market (O9c) or a swap (O9d).
 */
export default function AddItemScreen() {
  const [uris, setUris] = useState<string[]>([]);
  const [asked, setAsked] = useState(false);
  const [what, setWhat] = useState('Fox mask, painted and weathered');
  const [how, setHow] = useState('Heat-formed EVA foam over a 3D-printed base, sealed, then hand-painted.');
  const [materials, setMaterials] = useState(['EVA foam', '3D-printed base', 'Acrylic paint']);
  const [tools, setTools] = useState(['Heat gun', 'Rotary tool', '3D printer']);

  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 10, quality: 0.7 });
    setAsked(true);
    if (!r.canceled) setUris(r.assets.map((a) => a.uri));
  };

  const count = Math.max(uris.length, 1);
  return (
    <DsScreen topBar={<TopBar title="1 of 3" onBack={() => router.back()} />}>
      {uris.length ? (
        <ScrollView horizontal contentContainerStyle={styles.strip} showsHorizontalScrollIndicator={false}>
          {uris.map((u) => (
            <Image key={u} source={{ uri: u }} style={styles.photo} accessibilityLabel="Photo you added" />
          ))}
        </ScrollView>
      ) : (
        <Thumb label="Mask" height={240} />
      )}
      <Button label={uris.length ? 'Change photos' : asked ? 'Choose photos again' : 'Choose photos'} variant="secondary" block onPress={pick} />
      <Txt variant="caption" color="inkMuted">
        Your phone shows your photos here. Hallola only receives the ones you add.
      </Txt>

      <Txt variant="heading" accessibilityRole="header">
        Tell us about it
      </Txt>
      <Input label="What is it?" value={what} onChangeText={setWhat} />
      <Input label="How it's made" value={how} onChangeText={setHow} multiline />
      <TagsField label="Materials" value={materials} onChange={setMaterials} placeholder="e.g. Worbla" />
      <TagsField label="Tools" value={tools} onChange={setTools} placeholder="e.g. Airbrush" />

      <Txt variant="headingSmall">Where should it go?</Txt>
      <Button
        label="Post to my collection"
        block
        disabled={!what.trim()}
        onPress={() => router.navigate({ pathname: '/onboarding/profile', params: { added: String(count) } })}
      />
      <Button label="Sell it on the Market" variant="secondary" block onPress={() => router.push({ pathname: '/onboarding/sell-item', params: { what } })} />
      <Button label="Offer it for swap" variant="secondary" block onPress={() => router.push({ pathname: '/onboarding/swap-item', params: { what } })} />
    </DsScreen>
  );
}

const styles = StyleSheet.create({
  strip: { gap: space[8] },
  photo: { width: 200, height: 240, borderRadius: radius.medium },
});
