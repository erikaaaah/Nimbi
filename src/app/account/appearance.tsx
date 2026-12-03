import { AppScreen } from '@/components/app/app-screen';
import { OptionCard } from '@/components/ds/controls';
import { Txt, useAppearance, type AppearancePref } from '@/components/ds/theme';

const OPTIONS: { pref: AppearancePref; title: string; body: string }[] = [
  { pref: 'light', title: 'Light', body: 'Paper and graphite, best in daylight' },
  { pref: 'dark', title: 'Dark', body: 'Easier on the eyes at night' },
  { pref: 'system', title: 'Match my phone', body: 'Switches when your phone does' },
];

/** AP1 · Appearance, and AP1m · Match my phone. Changes the whole app straight away. */
export default function AppearanceScreen() {
  const { pref, setPref } = useAppearance();
  return (
    <AppScreen title="Appearance" tab="profile">
      <Txt variant="heading" accessibilityRole="header">
        Appearance
      </Txt>
      <Txt color="inkMuted">Choose how Hallola looks. You can change this anytime.</Txt>
      {OPTIONS.map((o) => (
        <OptionCard key={o.pref} title={o.title} description={o.body} selected={pref === o.pref} onPress={() => setPref(o.pref)} />
      ))}
    </AppScreen>
  );
}
