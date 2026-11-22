import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Pill, TopBar } from '@/components/top-bar';
import { Body, Button, Card, Placeholder, Screen, Small } from '@/components/ui';
import { Colors, Spacing, Type } from '@/constants/theme';
import { simplifyOptions } from '@/data/mock';

/** 10 · Simplify options. Three ways to move a number, each shown on the avatar. */
export default function SimplifyScreen() {
  return (
    <Screen header={<TopBar title="Three ways to change it" />}>
      <View style={styles.readRow}>
        <Pill label="read this page" inverted />
      </View>
      <Placeholder caption="Three ways to move that number, each one shown on your avatar" height={240} />
      <Body>
        You tapped the cost. Three ways to bring it down, each one shown on your avatar. The look is kept where it can
        be.
      </Body>

      {simplifyOptions.map((o) => (
        <Card key={o.name} title={o.name} subtitle={o.keeps}>
          <View style={styles.statsRow}>
            <Text style={styles.stat}>{o.hours}</Text>
            <Text style={styles.stat}>{o.cost}</Text>
            <View style={styles.spacer} />
            <Button
              label="Apply"
              variant="secondary"
              onPress={() => router.dismissTo({ pathname: '/design/plan', params: { version: o.name } })}
            />
          </View>
          <Placeholder caption="This version on your avatar" height={110} />
        </Card>
      ))}

      <Small>Applying re-renders the try-on and updates the estimate. The original stays saved.</Small>
    </Screen>
  );
}

const styles = StyleSheet.create({
  readRow: { alignItems: 'flex-end' },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, marginVertical: Spacing.two },
  stat: { ...Type.label, color: Colors.text },
  spacer: { flex: 1 },
});
