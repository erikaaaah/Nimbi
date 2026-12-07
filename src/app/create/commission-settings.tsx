import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Panel, Stepper } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';
import { Button, Switch } from '@/components/ds/controls';
import { ChevronRight } from '@/components/ds/icons';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, space } from '@/constants/tokens';
import { depositSummary, makesSummary, pricesSummary, saveCommissions, turnaroundSummary, useMyCommissions } from '@/lib/my-commissions';

/** One line of a settings card: a bold title with a short summary under it, and a control on the right. */
function SettingRow({ title, detail, first, children }: { title: string; detail: string; first?: boolean; children?: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={[styles.row, !first && { borderTopWidth: borderWidth.default, borderTopColor: c.border }]}>
      <View style={styles.flex}>
        <Txt variant="bodyStrong">{title}</Txt>
        <Txt variant="caption" color="inkMuted">
          {detail}
        </Txt>
      </View>
      {children}
    </View>
  );
}

/** A settings line that opens its own screen. */
function LinkRow({ title, detail, href, first }: { title: string; detail: string; href: Href; first?: boolean }) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${detail}`}
      onPress={() => router.push(href)}
      {...handlers}
      style={state === 'pressed' && { backgroundColor: c.subtle }}>
      <SettingRow title={title} detail={detail} first={first}>
        <ChevronRight color={c.inkMuted} size={16} />
      </SettingRow>
    </Pressable>
  );
}

/** P5 · Commission settings (Sam): open or closed, slots, and what buyers see. */
export default function CommissionSettingsScreen() {
  const { settings } = useMyCommissions();
  // Shows what's saved (blank for a new maker) until the maker changes something here.
  const [draft, setDraft] = useState<{ open: boolean; slots: number } | null>(null);
  const open = draft?.open ?? settings.open;
  const slots = draft?.slots ?? settings.slots;
  const setSlots = (n: number) => setDraft({ open, slots: n });
  return (
    <AppScreen title="Commissions">
      {/* A maker moment, so it sits on twill (the maker texture), dimmed well down because text sits on it. */}
      <Texture name="twill" seam tint={0.85} style={styles.swatch}>
        <Txt variant="headingSmall" accessibilityRole="header">
          Your commissions
        </Txt>
        <Txt>{open ? `Open · ${slots} ${slots === 1 ? 'slot' : 'slots'} this month` : 'Closed to new requests'}</Txt>
      </Texture>

      {/* Open or closed, and how many: the two things a maker changes most. */}
      <Panel style={styles.card}>
        <SettingRow title="Taking commissions" detail="Buyers can send you requests" first>
          <Switch
            label="Taking commissions"
            hideLabel
            value={open}
            // Opening with no slots would read "Open · 0 slots", so start at one.
            onValueChange={(v) => setDraft({ open: v, slots: v && !slots ? 1 : slots })}
          />
        </SettingRow>
        <SettingRow title="Slots this month" detail="How many you can take on">
          <Stepper value={slots} onChange={setSlots} min={0} max={20} label="Slots this month" compact />
        </SettingRow>
      </Panel>

      {/* What buyers see, each with its own screen. */}
      <Panel style={styles.card}>
        <LinkRow title="What you make" detail={makesSummary(settings.makes) ?? 'Not set'} href="/create/what-you-make" first />
        <LinkRow
          title="Prices"
          detail={pricesSummary(settings.bands.filter((b) => settings.makes.includes(b.name))) ?? 'Not set'}
          href="/create/prices"
        />
        <LinkRow title="Turnaround" detail={turnaroundSummary(settings) ?? 'Not set'} href="/create/turnaround" />
        <LinkRow title="Deposit" detail={depositSummary(settings) ?? 'Not set'} href="/create/deposit" />
      </Panel>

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
  flex: { flex: 1, gap: 2 },
  swatch: { padding: space[16], gap: space[4] },
  // The rows draw their own dividers, edge to edge inside the card.
  card: { paddingVertical: 0, gap: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingVertical: space[16] },
});
