import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, FieldLabel, Panel, Thumb } from '@/components/app/blocks';
import { Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/**
 * CH1 · Project page · Rosa's rainbow light-up wings: the costume, what it's for, and its pieces.
 * The hero and the wings thumbnail are labeled placeholders until the photo is in the repo.
 */
export default function RainbowWingsScreen() {
  return (
    <AppScreen title="Project" tab="projects">
      <Tag kind="project" label="Project" />
      <Thumb label="Photo needed · Rainbow LED feathered wings, pink bodysuit, furry hood" height={360} />
      <Txt variant="heading" accessibilityRole="header">
        Rainbow light-up wings
      </Txt>
      <Byline
        person="rosa"
        detail="Costumes · Berkeley · 2h"
        onPress={() => router.push({ pathname: '/profile/maker/[id]', params: { id: 'rosa' } })}
      />
      <Txt>
        Rainbow LED wings with feathered tips, lit from the frame so they glow in the dark, plus a pink bodysuit and a furry hood. Made for a night parade.
      </Txt>
      <View style={styles.tags}>
        <Tag kind="forSale" label="Night parade · May" />
        <Tag kind="project" label="1 of 5 pieces done" />
      </View>

      <Panel>
        <FieldLabel>Pieces</FieldLabel>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Wings. Rosa Diaz, ready April 30. Commissioned"
          onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'rosa' } })}
          style={styles.piece}>
          <Thumb label="Wings" size={56} />
          <View style={styles.flex}>
            <Txt variant="bodyStrong">Wings</Txt>
            <Txt variant="caption" color="inkMuted">
              Rosa Diaz · ready Apr 30
            </Txt>
          </View>
          <Tag kind="commission" label="Commissioned" />
        </Pressable>
      </Panel>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  piece: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
});
