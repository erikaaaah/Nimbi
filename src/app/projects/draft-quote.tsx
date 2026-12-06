import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, Panel, Receipt, Thumb } from '@/components/app/blocks';
import { Button } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';

/**
 * DT3 · Quote from the draft: the final sketch, the split you designed (Rosa makes some,
 * you make some) line by line, or Rosa makes all of it.
 */
export default function DraftQuoteScreen() {
  const [split, setSplit] = useState(true);
  return (
    <AppScreen title="Rosa's quote" tab="projects">
      <Byline person="rosa" detail="Quote for the fairy wings, as you designed them" />
      <Thumb label={'Photo needed\nFinal wing sketch'} height={512} dashed />

      <Choice selected={split} label="Split: Rosa makes some, you make some. $200" onPress={() => setSplit(true)}>
        <Txt variant="label" color="inkMuted">
          Split · Rosa makes some, you make some
        </Txt>
        <Receipt
          boxed={false}
          rows={[
            { label: 'Wings and fitting (1.5 hrs)', value: '$150' },
            { label: 'Tip sheet for the skirt', value: '$25' },
            { label: 'Materials', value: '$60' },
            { label: 'Design session credit', value: '−$25' },
            { label: 'Total', value: '$200', strong: true },
            { label: 'Deposit today', value: '$80' },
            { label: 'Ready', value: 'Wed, Oct 29' },
          ]}
        />
      </Choice>
      <Choice selected={!split} label="Or Rosa makes all of it. $225 after credit" onPress={() => setSplit(false)}>
        <Receipt boxed={false} rows={[{ label: 'Or Rosa makes all of it', value: '$225 after credit' }]} />
      </Choice>

      <Panel tone="note">
        <Txt variant="caption">Rosa is credited for the design and the wings on the project page.</Txt>
      </Panel>
      <Button
        label={split ? 'Accept and pay $80 deposit' : 'Accept and pay the deposit'}
        block
        onPress={() => router.replace('/projects/commission')}
      />
      <Button label="Change the split" variant="secondary" block onPress={() => (router.canGoBack() ? router.back() : router.navigate('/projects/design-session'))} />
    </AppScreen>
  );
}

/** One way to go: a card that takes a strong outline when it's the one picked. */
function Choice({ selected, label, onPress, children }: { selected: boolean; label: string; onPress: () => void; children: ReactNode }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.choice,
        { backgroundColor: c.surface, borderColor: selected ? c.ink : c.border, borderWidth: selected ? borderWidth.strong : borderWidth.default },
      ]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: { padding: space[16], gap: space[8], borderRadius: radius.large },
});
