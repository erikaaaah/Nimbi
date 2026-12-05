import { DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Fasthand_400Regular } from '@expo-google-fonts/fasthand';
import { Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppearanceProvider, useTheme } from '@/components/ds/theme';
import { Colors } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // The Carnival type faces. Keys match `font` in constants/tokens.ts.
  const [loaded, error] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Sora_600SemiBold,
    Sora_700Bold,
    Fasthand_400Regular,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <AppearanceProvider>
      <AppStack />
    </AppearanceProvider>
  );
}

/** One stack for every screen. Each Carnival screen draws its own top bar and tab bar. */
function AppStack() {
  const { scheme, c } = useTheme();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.background },
        }}>
        <Stack.Screen name="index" options={{ title: 'Hallola', contentStyle: { backgroundColor: Colors.background } }} />
        <Stack.Screen name="studio" options={{ title: 'The Studio', contentStyle: { backgroundColor: Colors.background } }} />
        <Stack.Screen name="menu" options={{ title: 'Menu', presentation: 'modal', contentStyle: { backgroundColor: Colors.background } }} />
        <Stack.Screen name="design-system" options={{ title: 'Design system' }} />
        <Stack.Screen name="projects/markup" options={{ title: 'Mark up', presentation: 'fullScreenModal' }} />
      </Stack>
    </>
  );
}
