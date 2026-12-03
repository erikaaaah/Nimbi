import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, Panel, Receipt, TextLink, Thumb } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** DT2 · Design session: the shared draft. Pick options together and decide who makes what. */
export default function DesignSessionScreen() {
  const [option, setOption] = useState('Option A');
  const [wings, setWings] = useState('Umbrella frame');
  const [skirt, setSkirt] = useState<string[]>(['Tulle and elastic']);
  const [warmth, setWarmth] = useState('Fleece underlayer');

  return (
    <AppScreen title="Draft with Rosa" tab="projects">
      <Txt variant="caption" color="inkMuted">
        Session · Thu 6:00 pm · 30 min
      </Txt>
      <Txt variant="heading" accessibilityRole="header">
        Fairy wings
      </Txt>
      <Button label="Join the video call" variant="secondary" block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'rosa' } })} />

      <View style={styles.row}>
        {['Option A', 'Option B'].map((o) => (
          <View key={o} style={styles.flex}>
            <Thumb label={`Photo needed · Wing sketch, ${o.toLowerCase()}`} height={150} dashed />
            <ChipChoice options={[o]} value={option} onChange={setOption} />
          </View>
        ))}
      </View>
      <TextLink label="✎ Sketch together" underline={false} href="/projects/markup" />

      <FieldLabel>Decided together</FieldLabel>
      <Txt color="inkMuted">Wings</Txt>
      <ChipChoice options={['Umbrella frame', 'Foam dome']} value={wings} onChange={setWings} />
      <Txt color="inkMuted">Skirt</Txt>
      <ChipChoice
        options={['Tulle and elastic', 'Extra gems +$15']}
        value={skirt}
        multi
        onChange={(o) => setSkirt(skirt.includes(o) ? skirt.filter((x) => x !== o) : [...skirt, o])}
      />
      <Txt color="inkMuted">Warmth</Txt>
      <ChipChoice options={['Fleece underlayer', 'Coat underneath']} value={warmth} onChange={setWarmth} />

      <FieldLabel>Who makes what</FieldLabel>
      <Receipt
        rows={[
          { label: 'Wings and fitting', value: 'Rosa makes' },
          { label: 'Skirt', value: "Marisol makes, with Rosa's plan" },
          { label: 'Fleece underlayer', value: 'Buy' },
        ]}
      />
      <Panel tone="note">
        <Txt variant="caption">Rosa: Sewing the skirt yourselves saves about $40, and Mia can help pick the tulle.</Txt>
      </Panel>

      <Button label="Request a quote from Rosa" block onPress={() => router.push('/projects/draft-quote')} />
      <TextLink center label="Save as a project" tone="ink" href="/projects" />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space[8] },
  row: { flexDirection: 'row', gap: space[12] },
});
