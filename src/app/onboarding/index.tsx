import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Wordmark } from '@/components/ds/brand';
import { Button } from '@/components/ds/controls';
import { DsScreen } from '@/components/ds/screen';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';

const wings = require('../../../assets/onboarding/butterfly-wings.jpg');

/** O1 · Welcome. What Hallola is, real work, and one thing to do: create an account. */
export default function WelcomeScreen() {
  return (
    <DsScreen>
      <View style={styles.head}>
        <Wordmark />
        <Txt variant="heading" accessibilityRole="header">
          A place to create and collaborate.
        </Txt>
        <Txt color="inkMuted">
          Show your work, sell from your collection, commission a maker, and swap materials with other makers.
        </Txt>
      </View>

      <WorkGrid />

      <Button label="Create an account" block onPress={() => router.push('/onboarding/create-account')} />
      <Pressable
        accessibilityRole="link"
        accessibilityHint="Log in is not built yet"
        hitSlop={8}
        style={styles.login}>
        <Txt variant="bodyStrong" style={styles.underline}>
          Log in
        </Txt>
      </Pressable>
    </DsScreen>
  );
}

/** One real build up front, with the kinds of things people make around it. */
function WorkGrid() {
  return (
    <View style={styles.grid} accessibilityLabel="Things people make on Hallola">
      <View style={styles.row}>
        <View style={[styles.tile, styles.hero]}>
          <Image
            source={wings}
            resizeMode="cover"
            style={styles.photo}
            accessibilityLabel="Hand-painted butterfly wings in teal and pink"
          />
        </View>
        <View style={styles.side}>
          <Kind label="Mask" />
          <Kind label="Kids' costume" />
        </View>
      </View>
      <View style={styles.row}>
        <Kind label="Wig" />
        <Kind label="Mask" />
        <Kind label="Pet costume" />
      </View>
    </View>
  );
}

function Kind({ label }: { label: string }) {
  const { c } = useTheme();
  return (
    <View style={[styles.tile, styles.kind, { backgroundColor: c.subtle }]}>
      <Txt variant="caption" color="inkMuted">
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[12], paddingTop: space[24] },
  grid: { gap: space[8] },
  row: { flexDirection: 'row', gap: space[8] },
  tile: { borderRadius: radius.medium, overflow: 'hidden' },
  hero: { flex: 2, aspectRatio: 1 },
  photo: { width: '100%', height: '100%' },
  side: { flex: 1, gap: space[8] },
  kind: { flex: 1, minHeight: 96, alignItems: 'center', justifyContent: 'center', padding: space[8] },
  login: { alignSelf: 'center', paddingVertical: space[8] },
  underline: { textDecorationLine: 'underline' },
});
