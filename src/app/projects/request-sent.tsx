import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Receipt, StitchedCard } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { people, type PersonId } from '@/data/hallola';

/**
 * C3 · Request sent (Rosa) and C3s (Sam): a stitched card on satin with what happens next,
 * and nothing charged yet.
 */
export default function RequestSentScreen() {
  const { maker = 'rosa' } = useLocalSearchParams<{ maker?: PersonId }>();
  const first = people[maker].name.split(' ')[0];
  const reply = maker === 'sam' ? 'He usually replies within a day.' : 'She usually replies in about 3 hours.';
  return (
    <AppScreen title="Request sent" tab="projects" back={false} background={<Texture name="satin" flat style={StyleSheet.absoluteFill} />}>
      <StitchedCard>
        <Txt variant="heading" accessibilityRole="header">
          {`Sent to ${first}`}
        </Txt>
        <Txt color="inkMuted">{`${reply} Nothing is charged until you accept a quote.`}</Txt>
        <Txt variant="label" color="inkMuted" style={styles.label}>
          What happens next
        </Txt>
        <Receipt
          boxed={false}
          rows={[
            { label: `${first} reviews your request`, value: 'Now' },
            { label: 'You get a quote, or questions', value: 'Usually today' },
            { label: 'Accept, ask, or pass', value: 'You decide' },
          ]}
        />
      </StitchedCard>
      <Button label="See it in Projects" block onPress={() => router.navigate('/projects')} />
      <Button label="Back to the Market" variant="link" onPress={() => router.navigate('/market')} style={styles.center} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  // The label sits close to its rows, a little apart from the line above.
  label: { marginTop: space[8], marginBottom: -space[8] },
  center: { alignSelf: 'center' },
});
