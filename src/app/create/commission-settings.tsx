import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ListRow, Panel, Stepper } from '@/components/app/blocks';
import { Button, Switch } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

/** P5 · Commission settings (Sam): open or closed, slots, and what buyers see. */
export default function CommissionSettingsScreen() {
  const [open, setOpen] = useState(true);
  const [slots, setSlots] = useState(3);
  return (
    <AppScreen title="Commissions" tab="post">
      <Panel>
        <Switch label="Taking commissions" value={open} onValueChange={setOpen} />
        <Txt variant="caption" color="inkMuted">
          Buyers can send you requests
        </Txt>
      </Panel>
      <Panel style={styles.slots}>
        <View style={styles.flex}>
          <Txt variant="bodyStrong">Slots this month</Txt>
          <Txt variant="caption" color="inkMuted">
            How many you can take on
          </Txt>
        </View>
        <Stepper value={slots} onChange={setSlots} min={0} max={20} label="Slots this month" />
      </Panel>
      <View>
        <ListRow label="What you make" value="Foam armor, Props, Helmets +2 more" href="/create/what-you-make" />
        <ListRow label="Prices" value="From $40 · up to $600+" href="/create/prices" />
        <ListRow label="Turnaround" value="2–3 weeks · rush +20%" href="/create/turnaround" />
        <ListRow label="Deposit" value="40% when the buyer accepts" href="/create/deposit" />
      </View>
      <Txt variant="caption" color="inkMuted">
        Buyers see these on your commission page and when they filter by craft, price and Needed by.
      </Txt>
      <Button label="Save" block onPress={() => router.back()} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  slots: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
});
