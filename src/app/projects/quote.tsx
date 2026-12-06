import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, Quote, Receipt, Thumb } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { photos } from '@/data/hallola';

/** C4 · Quote received: Rosa's plan in her words, her sketch, the price line by line, and the deposit. */
export default function QuoteScreen() {
  return (
    <AppScreen title="Quote" tab="projects">
      <Byline person="rosa" detail="Costumes · Berkeley · 4.9 ★" />
      <Quote text="Let's make it together. I'll make the wings: wire frames covered in printed cotton, with a painted border and a few gems, on soft elastic straps. You make the skirt: two layers of lavender tulle on an elastic waist. I'll send a tip sheet. Ready Wed, Oct 29." />
      <Thumb image={photos.fairySketch} label="Rosa's sketch of Mia's fairy costume" height={380} />
      <Receipt
        rows={[
          { label: 'Making the wings (1.5 hrs)', value: '$23' },
          { label: 'Materials (wire, printed cotton, paint, gems, elastic)', value: '$25' },
          { label: 'Rush (not needed)', value: '$0' },
          { label: 'Total', value: '$48', strong: true },
          { label: 'Deposit today', value: '$20' },
          { label: 'On delivery', value: '$28' },
        ]}
      />
      <Txt variant="caption" color="inkMuted">
        {"Fit: the wings sit on elastic straps sized to Mia's shoulders, and the tip sheet sizes the skirt to her height."}
      </Txt>
      <Button label="Accept and pay $20 deposit" block onPress={() => router.replace('/projects/commission')} />
      <View style={styles.row}>
        <Button label="Ask a question" variant="secondary" block small style={styles.flex} onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'rosa' } })} />
        <Button label="Not now" variant="secondary" block small style={styles.flex} onPress={() => (router.canGoBack() ? router.back() : router.navigate('/projects'))} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: space[12] },
});
