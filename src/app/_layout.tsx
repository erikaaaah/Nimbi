import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
        }}>
        <Stack.Screen name="index" options={{ title: 'Hallola' }} />
        <Stack.Screen name="studio" options={{ title: 'The Studio' }} />
        <Stack.Screen name="menu" options={{ title: 'Menu', presentation: 'modal' }} />
      </Stack>
    </>
  );
}
