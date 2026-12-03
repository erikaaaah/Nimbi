import { Stack } from 'expo-router';

import { useTheme } from '@/components/ds/theme';

/** Registration and onboarding: one path, from Welcome to the first question. */
export default function OnboardingLayout() {
  const { c } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
      <Stack.Screen name="index" options={{ title: 'Welcome to Hallola' }} />
      <Stack.Screen name="create-account" options={{ title: 'Create account' }} />
      <Stack.Screen name="interests" options={{ title: 'What are you into?' }} />
    </Stack>
  );
}
