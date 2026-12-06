import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';

import { ItemPhoto, SAMPLE_ITEM } from '@/components/app/item';
import { TagsField } from '@/components/app/tags-field';
import { Button, Input } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';

/**
 * O9b · Tell us about it, after O9a (the phone's own photo picker): the photo, what it is,
 * how it's made, materials and tools, then where it goes: your collection, the Market (O9c)
 * or a swap (O9d). Tap the photo to choose photos again.
 */
export default function AddItemScreen() {
  const [uris, setUris] = useState<string[]>([]);
  const [what, setWhat] = useState(SAMPLE_ITEM.title);
  const [how, setHow] = useState('Heat-formed EVA foam over a 3D-printed base, sealed, then hand-painted.');
  const [materials, setMaterials] = useState(['EVA foam', '3D-printed base', 'Acrylic paint']);
  const [tools, setTools] = useState(['Heat gun', 'Rotary tool', '3D printer']);

  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 10, quality: 0.7 });
    if (!r.canceled) setUris(r.assets.map((a) => a.uri));
  };

  const photo = uris[0];
  const count = Math.max(uris.length, 1);
  return (
    <DsScreen topBar={<TopBar title="1 of 3" onBack={() => router.back()} />}>
      <ItemPhoto uri={photo} height={260} onPress={pick} />

      <Txt variant="heading" accessibilityRole="header">
        Tell us about it
      </Txt>
      <Input label="What is it?" value={what} onChangeText={setWhat} />
      <Input label="How it's made" value={how} onChangeText={setHow} multiline />
      <TagsField
        label="Materials"
        value={materials}
        onChange={setMaterials}
        suggestions={['EVA foam', '3D-printed base', 'Acrylic paint', 'Contact cement', 'Worbla']}
        placeholder="e.g. Resin"
      />
      <TagsField
        label="Tools"
        value={tools}
        onChange={setTools}
        suggestions={['Heat gun', 'Rotary tool', 'Airbrush', '3D printer']}
        placeholder="e.g. Sander"
      />

      <Txt variant="headingSmall" accessibilityRole="header">
        Where should it go?
      </Txt>
      <Button
        label="Post to my collection"
        block
        disabled={!what.trim()}
        onPress={() => router.navigate({ pathname: '/onboarding/profile', params: { added: String(count) } })}
      />
      <Button
        label="Sell it on the Market"
        variant="secondary"
        block
        onPress={() => router.push({ pathname: '/onboarding/sell-item', params: { what, photo } })}
      />
      <Button
        label="Offer it for swap"
        variant="secondary"
        block
        onPress={() => router.push({ pathname: '/onboarding/swap-item', params: { what, photo } })}
      />
    </DsScreen>
  );
}
