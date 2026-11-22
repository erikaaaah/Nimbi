import { Stack } from 'expo-router';
import { View } from 'react-native';

import { Fairy } from '@/components/fairy';
import { Colors } from '@/constants/theme';

/** Phase 3 · Design it. The fairy stays put while the screens change underneath it. */
export default function DesignLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
        <Stack.Screen name="index" options={{ title: 'Designing your costume' }} />
        <Stack.Screen name="try-on" options={{ title: 'Try-on' }} />
        <Stack.Screen name="plan" options={{ title: 'Your plan' }} />
        <Stack.Screen name="simplify" options={{ title: 'Three ways to change it' }} />
        <Stack.Screen name="skill-gap" options={{ title: 'Skill gap' }} />
      </Stack>
      <Fairy />
    </View>
  );
}
