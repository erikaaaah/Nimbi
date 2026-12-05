import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Byline, ChipChoice, FieldLabel, Panel, Receipt } from '@/components/app/blocks';
import { Button, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { makerById, people } from '@/data/hallola';

/** M5 · A maker's commissions (Rosa) and M5s (Sam): what they make, prices, turnaround, and how to start. */
export default function MakerCommissionsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const m = makerById(id);
  const name = people[m.id].name.split(' ')[0];
  const [kind, setKind] = useState<string | null>(null);

  return (
    <AppScreen title="Commissions" tab="discover">
      <Byline person={m.id} detail={m.detail ?? m.stats} onPress={() => router.push({ pathname: '/profile/maker/[id]', params: { id: m.id } })} />
      <Panel tone="note">
        <Txt variant="bodyStrong">{m.open ?? m.stats}</Txt>
      </Panel>

      <FieldLabel>{`What ${name} makes`}</FieldLabel>
      <View style={styles.tags}>
        {(m.makes ?? m.tags).map((t) => (
          <Tag key={t} kind="forSale" label={t} />
        ))}
      </View>

      {m.prices ? <Receipt rows={m.prices.map((p) => ({ label: p.label, value: p.value }))} /> : <Txt variant="bodyStrong">{m.range}</Txt>}
      {m.turnaround ? (
        <Receipt rows={[{ label: 'Turnaround', value: m.turnaround }]} />
      ) : null}

      {m.kinds ? (
        <>
          <FieldLabel>What would you like made?</FieldLabel>
          <ChipChoice options={m.kinds} value={kind} onChange={setKind} />
        </>
      ) : null}

      <Button
        label="Request a quote"
        block
        onPress={() => router.push({ pathname: '/projects/request', params: { maker: m.id, ...(kind ? { kind } : {}) } })}
      />
      <Button label="Design it together · from $25" variant="secondary" block onPress={() => router.push('/projects/design-together')} />
      <Button
        label={`Message ${name}`}
        variant="link"
        onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${m.id}` } })}
        style={styles.center}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8], marginTop: space[4] },
  center: { alignSelf: 'center' },
});
