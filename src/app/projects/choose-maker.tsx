import { router } from 'expo-router';
import { View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { TextLink } from '@/components/app/blocks';
import { MakerCard } from '@/components/app/market';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { makers, people } from '@/data/hallola';

/**
 * Choose a maker: after "Make the whole thing" (Work with a maker), pick who to ask for a
 * quote. Tapping a maker starts the request to them; "See their work" opens their profile.
 */
export default function ChooseMakerScreen() {
  return (
    <AppScreen title="Choose a maker" tab="discover">
      <Txt variant="heading" accessibilityRole="header">
        Who should make it?
      </Txt>
      <Txt color="inkMuted">
        {`${makers.length} makers are taking commissions. Pick one to request a quote. Nothing is charged until you accept.`}
      </Txt>
      {makers.map((m) => (
        <View key={m.id} style={{ gap: space[8] }}>
          <MakerCard maker={m} lead="face" onPress={() => router.push({ pathname: '/projects/request', params: { maker: m.id } })} />
          <TextLink
            label={`See ${people[m.id].name.split(' ')[0]}'s work ›`}
            underline={false}
            onPress={() => router.push({ pathname: '/market/maker/[id]', params: { id: m.id } })}
          />
        </View>
      ))}
    </AppScreen>
  );
}
