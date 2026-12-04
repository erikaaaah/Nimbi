import { Redirect } from 'expo-router';

/** The app opens on onboarding's Welcome. */
export default function Index() {
  return <Redirect href="/onboarding" />;
}
