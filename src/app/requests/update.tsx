import { router } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice } from '@/components/app/blocks';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';

/** K6 · Post an update (Rosa's view). */
export default function PostUpdateScreen() {
  const [text, setText] = useState('Wire frames are shaped and the fabric is on. The border gets painted tomorrow.');
  const [kind, setKind] = useState('Just an update');
  return (
    <AppScreen title="Update" tab="projects">
      <Tag kind="commission" label="Rosa's view" />
      <Input label="What's new" value={text} onChangeText={setText} multiline />
      <ChipChoice options={['Ask Marisol for a try-on photo', 'Just an update']} value={kind} onChange={setKind} />
      <Button label="Post update" block disabled={!text.trim()} onPress={() => router.back()} />
      <Txt variant="caption" color="inkMuted">
        Marisol sees it on the project page and gets a notification.
      </Txt>
    </AppScreen>
  );
}
