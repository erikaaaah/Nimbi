import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, FieldLabel, Quote, Receipt, Thumb } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { space } from '@/constants/tokens';

/** K2 · Request detail (Rosa's view): the brief, the pictures, the measurements, and what to do. */
export default function RequestDetailScreen() {
  return (
    <AppScreen title="Request" tab="projects">
      <Tag kind="commission" label="Rosa's view" />
      <Byline person="marisol" prefix="From" detail="Oakland · 5.0 ★ as a buyer (4)" onPress={() => router.push({ pathname: '/profile/maker/[id]', params: { id: 'marisol' } })} />
      <Tag kind="forSale" label="Fairy wings · for Mia" />
      <Quote text="Fairy wings that sparkle, teal and lavender, light enough to wear all night. The rest needs to be warm for trick-or-treating." />
      <View style={styles.row}>
        <Thumb label="Photo needed · Mia's crayon drawing of a fairy" height={140} dashed style={styles.flex} />
        <Thumb label="Inspiration photo" height={140} style={styles.flex} />
      </View>
      <Receipt
        rows={[
          { label: 'Wearer', value: 'Mia' },
          { label: 'Age', value: '8' },
          { label: 'Needed by', value: 'Fri, Oct 31 · 9 days' },
          { label: 'Wants', value: 'Made for them' },
          { label: 'It has to', value: 'be warm · face clear · allow stairs' },
        ]}
      />
      <FieldLabel>{"Mia's measurements · Oct 12"}</FieldLabel>
      <Receipt
        rows={[
          { label: 'Height', value: '132 cm' },
          { label: 'Chest', value: '64 cm' },
          { label: 'Waist', value: '58 cm' },
          { label: 'Inseam', value: '58 cm' },
        ]}
      />
      <Button label="Write a quote" block onPress={() => router.push('/requests/quote')} />
      <View style={styles.row}>
        <Button label="Ask a question" variant="secondary" block style={styles.flex} small onPress={() => router.push('/requests/ask')} />
        <Button label="Decline" variant="secondary" block style={styles.flex} small onPress={() => router.push('/requests/decline')} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: space[12] },
});
