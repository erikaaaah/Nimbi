import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ListRow, TextLink, notYet } from '@/components/app/blocks';
import { Input } from '@/components/ds/controls';

const TOPICS = ['Commissions and quotes', 'Payments and refunds', 'Swaps and meetups', "Safety for kids' costumes"];

/** AC6 · Help and safety. */
export default function HelpScreen() {
  const [q, setQ] = useState('');
  const shown = TOPICS.filter((t) => t.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <AppScreen title="Help" tab="profile">
      <Input label="Search help" placeholder="e.g. refund a deposit" value={q} onChangeText={setQ} />
      <View>
        {shown.map((t) => (
          <ListRow key={t} label={t} onPress={() => notYet(`Help for ${t.toLowerCase()}`)} />
        ))}
      </View>
      <TextLink label="Report a problem with a deal" tone="alert" underline={false} onPress={() => router.push('/account/orders')} />
      <TextLink label="Community guidelines" tone="ink" underline={false} onPress={() => notYet('The community guidelines page')} />
      <TextLink label="Contact us" tone="ink" underline={false} onPress={() => notYet('Contact us')} />
    </AppScreen>
  );
}
