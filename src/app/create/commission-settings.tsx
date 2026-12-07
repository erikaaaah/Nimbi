import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ListRow, Panel, Stepper } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Button, Switch } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { depositSummary, makesSummary, pricesSummary, saveCommissions, turnaroundSummary, useMyCommissions } from '@/lib/my-commissions';

/** P5 · Commission settings (Sam): open or closed, slots, and what buyers see. */
export default function CommissionSettingsScreen() {
  const { ready, settings } = useMyCommissions();
  const [open, setOpen] = useState(false);
  const [slots, setSlots] = useState(0);
  // Start from what's saved (blank for a new maker).
  useEffect(() => {
    if (!ready) return;
    setOpen(settings.open);
    setSlots(settings.slots);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AppScreen title="Commissions">
      {/* A maker moment, so it sits on twill (the maker texture), dimmed well down because text sits on it. */}
      <Texture name="twill" seam tint={0.85} style={styles.swatch}>
        <Txt variant="headingSmall" accessibilityRole="header">
          Your commissions
        </Txt>
        <Txt>{open ? `Open · ${slots} ${slots === 1 ? 'slot' : 'slots'} this month` : 'Closed to new requests'}</Txt>
      </Texture>
      <Panel>
        <Switch
          label="Taking commissions"
          value={open}
          onValueChange={(v) => {
            setOpen(v);
            if (v && !slots) setSlots(1);
          }}
        />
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
        <ListRow label="What you make" value={makesSummary(settings.makes) ?? 'Not set'} href="/create/what-you-make" />
        <ListRow label="Prices" value={pricesSummary(settings.bands.filter((b) => settings.makes.includes(b.name))) ?? 'Not set'} href="/create/prices" />
        <ListRow label="Turnaround" value={turnaroundSummary(settings) ?? 'Not set'} href="/create/turnaround" />
        <ListRow label="Deposit" value={depositSummary(settings) ?? 'Not set'} href="/create/deposit" />
      </View>
      <Txt variant="caption" color="inkMuted">
        Buyers see these on your commission page and when they filter by craft, price and Needed by.
      </Txt>
      <Button
        label="Save"
        block
        onPress={async () => {
          await saveCommissions({ open, slots });
          router.back();
        }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  swatch: { padding: space[16], gap: space[4] },
  slots: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
});
