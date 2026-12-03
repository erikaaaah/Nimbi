import { router, useNavigation } from 'expo-router';
import { Image, type ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';

import { Wordmark } from '@/components/ds/brand';
import { Button } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';

/** Figma "O1 · Welcome", collage "makers' work". Photos are cropped to their tiles. */
const photos = {
  mask: require('../../../assets/onboarding/welcome-mask.jpg'),
  sewing: require('../../../assets/onboarding/welcome-sewing.jpg'),
  circuit: require('../../../assets/onboarding/welcome-circuit.jpg'),
  crafting: require('../../../assets/onboarding/welcome-crafting.jpg'),
};

/** O1 · Welcome. What Hallola is, real people making things, and one thing to do: create an account. */
export default function WelcomeScreen() {
  // The app opens here, so there is only somewhere to go back to when you came from the menu.
  const canGoBack = useNavigation().canGoBack();

  return (
    <DsScreen topBar={canGoBack ? <TopBar title="Welcome" titleNode={<View />} onBack={() => router.back()} /> : undefined}>
      <View style={styles.head}>
        <Wordmark />
        <Txt variant="heading" accessibilityRole="header">
          A place to create and collaborate.
        </Txt>
        <Txt color="inkMuted">
          Bring a costume idea to life: learn to make it yourself, or team up with a maker to design and build it
          together. Share your work, build your collection, and sell or swap materials.
        </Txt>
      </View>

      <View style={styles.collage} accessibilityLabel="People making things on Hallola">
        <View style={[styles.row, styles.top]}>
          <Photo source={photos.mask} flex={208} label="A gold and black glitter mask with feathers" />
          <Photo source={photos.sewing} flex={135} label="A teenager sewing burgundy fabric at a machine" />
        </View>
        <View style={[styles.row, styles.bottom]}>
          <Photo source={photos.circuit} flex={168} label="A maker soldering a circuit board" />
          <Photo source={photos.crafting} flex={173} label="A kid cutting out paper shapes at the table" />
        </View>
      </View>

      <Button label="Create an account" block onPress={() => router.push('/onboarding/create-account')} />
      <Pressable accessibilityRole="link" onPress={() => router.push('/auth/login')} hitSlop={8} style={styles.login}>
        <Txt variant="bodyStrong" color="accentPressed" style={styles.underline}>
          Log in
        </Txt>
      </Pressable>
    </DsScreen>
  );
}

function Photo({ source, flex, label }: { source: ImageSourcePropType; flex: number; label: string }) {
  return (
    <View style={[styles.tile, { flex }]}>
      <Image source={source} resizeMode="cover" style={styles.photo} accessibilityLabel={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[12], paddingTop: space[24] },
  collage: { gap: space[8] },
  row: { flexDirection: 'row', gap: space[8] },
  // Figma: 172 and 140 tall in a 350-wide collage.
  top: { aspectRatio: 350 / 172 },
  bottom: { aspectRatio: 350 / 140 },
  tile: { borderRadius: radius.medium, overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  login: { alignSelf: 'center', paddingVertical: space[8] },
  underline: { textDecorationLine: 'underline' },
});
