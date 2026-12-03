import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, Panel } from '@/components/app/blocks';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** PR3 · Open orders: ship or hand over, then mark it. You're paid when the buyer confirms. */
export default function OrdersScreen() {
  const [show, setShow] = useState('Open · 2');
  const [tracking, setTracking] = useState('');
  const [shipped, setShipped] = useState(false);
  const [picked, setPicked] = useState(false);
  const open = [!shipped, !picked].filter(Boolean).length;

  return (
    <AppScreen title="Orders" tab="profile">
      <ChipChoice options={[`Open · ${open}`, 'Done']} value={show.startsWith('Open') ? `Open · ${open}` : 'Done'} onChange={setShow} />
      {show.startsWith('Open') ? (
        <>
          {!shipped ? (
            <Panel>
              <Txt variant="bodyStrong">Worbla, 2 sheets</Txt>
              <Txt variant="caption" color="inkMuted">
                Ana Lopez · paid $40 · ship by today
              </Txt>
              <Input
                label="Tracking number (optional)"
                placeholder="Paste it from your carrier's receipt"
                value={tracking}
                onChangeText={setTracking}
                inputProps={{ autoCapitalize: 'characters' }}
              />
              <View style={styles.row}>
                <Button label="Mark as shipped" block style={styles.flex} onPress={() => setShipped(true)} />
                <Button label="Message" variant="secondary" onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'ana' } })} />
              </View>
            </Panel>
          ) : null}
          {!picked ? (
            <Panel>
              <Txt variant="bodyStrong">Resin eyes, set of 6</Txt>
              <Txt variant="caption" color="inkMuted">
                Dani Sato · paid $18 · pickup Wed · Fruitvale BART
              </Txt>
              <View style={styles.row}>
                <Button label="Picked up" block style={styles.flex} onPress={() => setPicked(true)} />
                <Button label="Message" variant="secondary" onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'dani' } })} />
              </View>
            </Panel>
          ) : null}
          {open === 0 ? <Txt color="inkMuted">All caught up.</Txt> : null}
        </>
      ) : (
        <>
          {shipped ? <DoneRow title="Worbla, 2 sheets" detail="Ana Lopez · shipped" /> : null}
          {picked ? <DoneRow title="Resin eyes, set of 6" detail="Dani Sato · picked up" /> : null}
          {!shipped && !picked ? <Txt color="inkMuted">Nothing finished yet this month.</Txt> : null}
        </>
      )}
      <Txt variant="caption" color="inkMuted">
        {"Ship it, or hand it over in person, then mark it. You're paid when the buyer confirms they got it, or 3 days after delivery."}
      </Txt>
    </AppScreen>
  );
}

function DoneRow({ title, detail }: { title: string; detail: string }) {
  return (
    <Panel>
      <Tag kind="done" label="Done" />
      <Txt variant="bodyStrong">{title}</Txt>
      <Txt variant="caption" color="inkMuted">
        {detail}
      </Txt>
    </Panel>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: space[8], alignItems: 'center' },
});
