import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ChipChoice, ChoiceCard, FieldLabel, Panel, SelectField, TextLink, toggle } from '@/components/app/blocks';
import { OnboardingStep } from '@/components/app/onboarding';
import { Sheet } from '@/components/app/sheet';
import { Button, Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, space } from '@/constants/tokens';
import { saveProfile } from '@/lib/my-profile';

const COUNTRIES = [
  'Argentina', 'Australia', 'Austria', 'Bahamas', 'Belgium', 'Brazil', 'Bulgaria', 'Canada', 'Chile', 'China', 'Colombia',
  'Costa Rica', 'Croatia', 'Czechia', 'Denmark', 'Dominican Republic', 'Ecuador', 'Egypt', 'Estonia', 'Finland', 'France',
  'Germany', 'Greece', 'Guatemala', 'Honduras', 'Hong Kong', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Ireland', 'Israel',
  'Italy', 'Jamaica', 'Japan', 'Kenya', 'Latvia', 'Lithuania', 'Luxembourg', 'Malaysia', 'Mexico', 'Morocco', 'Netherlands',
  'New Zealand', 'Nigeria', 'Norway', 'Panama', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Puerto Rico', 'Romania',
  'Singapore', 'Slovakia', 'South Africa', 'South Korea', 'Spain', 'Sweden', 'Switzerland', 'Taiwan', 'Thailand',
  'Turkey', 'Ukraine', 'United Kingdom', 'United States', 'Uruguay', 'Vietnam',
];

/** Placeholder city lookup (O6e) until a places service is wired up. */
const CITIES = [
  { name: 'Oakland, CA', detail: 'Alameda County · 94601 and nearby' },
  { name: 'Oakley, CA', detail: 'Contra Costa County' },
  { name: 'Oakland Park, FL', detail: 'Broward County' },
  { name: 'Berkeley, CA', detail: 'Alameda County' },
  { name: 'San Francisco, CA', detail: 'San Francisco County' },
];

type Status = 'idle' | 'asking' | 'denied' | 'failed';

/** O6 · Where are you located? (O6b permission, O6c found, O6d country, O6e city, O6f chosen.) */
export default function LocationScreen() {
  const { c } = useTheme();
  const [area, setArea] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [country, setCountry] = useState<string | null>(null);
  const [city, setCity] = useState('');
  const [picking, setPicking] = useState(false);
  const [search, setSearch] = useState('');
  const [handover, setHandover] = useState<string[]>(['Pickup', 'Ship']);

  const useMine = async () => {
    setStatus('asking');
    try {
      const { status: perm } = await Location.requestForegroundPermissionsAsync();
      if (perm !== 'granted') return setStatus('denied');
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
      const [place] = await Location.reverseGeocodeAsync(pos.coords);
      const name = [place?.district ?? place?.subregion, place?.city, place?.region].filter(Boolean).join(', ');
      if (!name) return setStatus('failed');
      setArea(name);
      setStatus('idle');
    } catch {
      // Reverse geocoding isn't available in every browser; fall back to typing it.
      setStatus('failed');
    }
  };

  const matches = city.trim().length >= 3 && !CITIES.some((x) => x.name === city) ? CITIES.filter((x) => x.name.toLowerCase().startsWith(city.trim().toLowerCase())) : [];
  const ready = !!area || (!!country && city.trim().length > 1);

  return (
    <OnboardingStep
      step="6 of 7"
      title="Where are you located?"
      help="To find materials, tools or makers near you."
      next={() => {
        // Only the area shows on your profile, never an exact address.
        void saveProfile({ area: area ?? city.trim() });
        router.push('/onboarding/profile');
      }}
      canNext={ready}
      nextLabel={area ? 'Next' : 'Continue'}>
      {area ? (
        <>
          <Panel style={styles.found}>
            <View style={styles.flex}>
              <Txt variant="caption" color="inkMuted">
                Your area · from your location
              </Txt>
              <Txt variant="bodyStrong">{area}</Txt>
            </View>
            <TextLink label="Change" underline={false} onPress={() => setArea(null)} />
          </Panel>
          <FieldLabel>How you hand things over</FieldLabel>
          <ChipChoice options={['Pickup', 'Ship']} value={handover} multi onChange={(o) => setHandover(toggle(handover, o))} />
          <Txt variant="caption" color="inkMuted">
            Only your neighborhood shows on your profile. If you buy something to be shipped, your address goes only to that
            seller.
          </Txt>
        </>
      ) : (
        <>
          <Button label={status === 'asking' ? 'Finding your area…' : 'Use my current location'} variant="secondary" block disabled={status === 'asking'} onPress={useMine} />
          <Txt variant="caption" color={status === 'denied' || status === 'failed' ? 'alert' : 'inkMuted'}>
            {status === 'denied'
              ? "Location is off for Hallola. That's fine: enter it yourself below."
              : status === 'failed'
                ? "We couldn't work out your area here. Enter it yourself below."
                : 'We only use your approximate area, never your exact address.'}
          </Txt>
          <Txt color="inkMuted" style={styles.center}>
            or enter it yourself
          </Txt>
          <FieldLabel>Country</FieldLabel>
          <SelectField value={country ?? undefined} placeholder="Choose a country" onPress={() => setPicking(true)} />
          <Input label="City or ZIP code" placeholder="Enter a city or ZIP code" value={city} onChangeText={setCity} inputProps={{ autoComplete: 'postal-code' }} />
          {matches.length ? (
            <View>
              {matches.map((m) => (
                <Pressable
                  key={m.name}
                  accessibilityRole="button"
                  onPress={() => {
                    setCity(m.name);
                    if (!country) setCountry(m.name.endsWith(', CA') || m.name.endsWith(', FL') ? 'United States' : country);
                  }}
                  style={[styles.suggestion, { borderBottomColor: c.border }]}>
                  <Txt variant="bodyStrong">{m.name}</Txt>
                  <Txt variant="caption" color="inkMuted">
                    {m.detail}
                  </Txt>
                </Pressable>
              ))}
            </View>
          ) : null}
        </>
      )}

      <Sheet visible={picking} onClose={() => setPicking(false)} title="Country">
        <Input label="Search countries" value={search} onChangeText={setSearch} />
        {COUNTRIES.filter((x) => x.toLowerCase().includes(search.trim().toLowerCase())).map((x) => (
          <ChoiceCard
            key={x}
            title={x}
            trailing={country === x ? <Txt color="accentPressed">✓</Txt> : <View />}
            onPress={() => {
              setCountry(x);
              setPicking(false);
              setSearch('');
            }}
          />
        ))}
      </Sheet>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  found: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  suggestion: { paddingVertical: space[12], borderBottomWidth: borderWidth.default, gap: 2 },
});
