import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ChoiceCard } from '@/components/app/blocks';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** E1 · New profile: nothing here yet, and four good places to start. */
export default function NewProfileScreen() {
  return (
    <AppScreen title="Profile" tab="profile">
      <View style={styles.head}>
        <Avatar person="marisol" size={72} />
        <View>
          <Txt variant="headingSmall" accessibilityRole="header">
            Marisol M.
          </Txt>
          <Txt variant="caption" color="inkMuted">
            Oakland · joined today
          </Txt>
        </View>
      </View>
      <Txt color="inkMuted">Your profile fills in as you go. Start with whichever fits:</Txt>
      <ChoiceCard title="Start a project" body="The look, the pieces, and how each gets made" onPress={() => router.push('/create/start-project')} />
      <ChoiceCard title="Add your fit models" body="Set up measurements once for you, your kids or your pets" onPress={() => router.push('/fit-models')} />
      <ChoiceCard title="Show something you've made or own" body="Your collection, even if you didn't make it" onPress={() => router.push('/create/share-work')} />
      <ChoiceCard
        title="Find a maker"
        body="Browse work and commission someone you like"
        onPress={() => router.push({ pathname: '/market', params: { show: 'Commission' } })}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
});
