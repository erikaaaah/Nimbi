import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen, HeaderIcons } from '@/components/app/app-screen';
import { ChoiceCard } from '@/components/app/blocks';
import { GraphPaper } from '@/components/ds/brand';
import { SewingPin } from '@/components/ds/sewing-pin';
import { Txt, useTheme } from '@/components/ds/theme';
import { screenMargin, space } from '@/constants/tokens';

const CHOICES = [
  { title: 'Share work', body: 'Something you made, with materials and techniques', href: '/create/share-work' as const },
  { title: 'Start a project', body: "A costume you're working on, and what you need for it", href: '/create/start-project' as const },
  { title: 'List an item', body: 'Sell or swap from your collection', href: '/create/list-item' as const },
  { title: 'Offer commissions', body: 'Open your slots, set prices and turnaround', href: '/create/commission-settings' as const },
  { title: 'Share a tutorial', body: 'Step by step, with photos', href: '/create/tutorial' as const },
];

/** Each card laid on the board a little off straight (Figma P1). */
const TILTS = [-0.6, 0.5, -0.3, 0.6, -0.5, 0.3];

/**
 * P1 · What are you sharing? Reached from Projects and Profile (v3 has no + Post tab).
 * Studio look: the choices are stitched patches on graph paper, the first one pinned.
 * The heading sits in a solid Linen band, never on the grid.
 */
export default function CreateScreen() {
  const { c } = useTheme();
  return (
    <AppScreen title="Post" home right={<HeaderIcons />} background={<GraphPaper />}>
      <Stack.Screen options={{ animation: 'none' }} />
      <View style={[styles.band, { backgroundColor: c.subtle }]}>
        <Txt variant="heading" accessibilityRole="header">
          What are you sharing?
        </Txt>
      </View>
      {CHOICES.map((choice, i) => (
        <ChoiceCard key={choice.title} title={choice.title} body={choice.body} stitched tilt={TILTS[i]} onPress={() => router.push(choice.href)}>
          {i === 0 ? <SewingPin size={72} angle={0} style={styles.pin} /> : null}
        </ChoiceCard>
      ))}
      <ChoiceCard
        title="Host an event"
        body="Meetups, swaps, workshops"
        stitched
        tilt={TILTS[5]}
        disabled
        trailing={
          <Txt variant="caption" color="inkMuted">
            Soon
          </Txt>
        }
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  // Full-bleed Linen band under the top bar, so the heading is on solid paper.
  band: { marginHorizontal: -screenMargin, marginTop: -space[16], paddingHorizontal: screenMargin, paddingTop: space[16], paddingBottom: space[16] },
  pin: { position: 'absolute', top: -4, right: space[24] },
});
