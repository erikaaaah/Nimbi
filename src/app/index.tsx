import { Redirect } from 'expo-router';

/**
 * The app opens on onboarding's Welcome. The old greyscale Studio is still
 * reachable from the menu (Menu › The Studio).
 */
export default function Index() {
  return <Redirect href="/onboarding" />;
}
