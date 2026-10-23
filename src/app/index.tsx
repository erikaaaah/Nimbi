import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Body, Button, Card, Divider, Eyebrow, Placeholder, Screen, Small, Title } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { exampleBuilds } from '@/data/mock';

/** 01 · Welcome. No sign-up and no prices: the free studio visit is the pitch. */
export default function WelcomeScreen() {
  return (
    <Screen>
      <Placeholder caption="Hero photo · one finished costume on a real person" height={320} />
      <Title>Design a costume that fits, from things you can find.</Title>
      <Button label="Start designing" onPress={() => router.push('/studio')} />
      <Button label="Watch how it works · 90 sec" variant="secondary" />

      <Divider />

      <Eyebrow>Made at Hallola Studio</Eyebrow>
      <Body>
        Real builds by real people, from a glued box to a machine-sewn one. The plan and the result,
        nothing about who made it.
      </Body>
      {exampleBuilds.map((build) => (
        <Card key={build.name} title={build.name} subtitle={build.stats} />
      ))}

      <Pressable accessibilityRole="link" onPress={() => router.push('/studio')} style={styles.link}>
        <Small style={styles.linkText}>I’ve been here before</Small>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { paddingVertical: Spacing.two },
  linkText: { color: Colors.text, textDecorationLine: 'underline' },
});
