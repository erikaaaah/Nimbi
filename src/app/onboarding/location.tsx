import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { ChipChoice, FieldLabel, SelectField, TextLink, toggle } from '@/components/app/blocks';
import { OnboardingStep } from '@/components/app/onboarding';
import { Sheet } from '@/components/app/sheet';
import { Button, Input } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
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

const DISTANCES = ['5 mi', '10 mi', '25 mi', '50 mi', '100 mi', 'Anywhere'];

/** Placeholder map from Figma O6c until a map service is wired up. */
const map = require('../../../assets/onboarding/location-map.jpg');

/**
 * O6 · Where are you located? O6b is the system permission prompt, O6c the area found,
 * O6d choosing a country, O6e typing a city, O6f a country chosen.
 */
export default function LocationScreen() {
  const { c } = useTheme();
  const [area, setArea] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [country, setCountry] = useState<string | null>(null);
  const [city, setCity] = useState('');
  const [picking, setPicking] = useState(false);
  const [search, setSearch] = useState('');
  const [distance, setDistance] = useState<string | null>(null);
  const [handover, setHandover] = useState<string[]>([]);
  const [missing, setMissing] = useState(false);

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

  const typed = city.trim();
  const matches =
    typed.length >= 3 && !CITIES.some((x) => x.name === city)
      ? CITIES.filter((x) => x.name.toLowerCase().startsWith(typed.toLowerCase()))
      : [];
  const entered = !!country && typed.length > 1;
  const next = () => {
    if (area || entered) {
      // Only the area shows on your profile, never an exact address.
      void saveProfile({ area: area ?? typed });
      return router.push('/onboarding/profile');
    }
    setMissing(true);
  };

  return (
    <OnboardingStep
      plain
      step="6 of 7"
      title="Where are you located?"
      help="To find materials, tools or makers near you."
      next={next}
      nextLabel={area ? 'Next' : 'Continue'}
      nextVariant={area ? 'primary' : 'secondary'}>
      {area ? (
        <>
          <View style={styles.field}>
            <FieldLabel>Your area · from your location</FieldLabel>
            <View style={[styles.box, styles.found, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Txt style={styles.flex}>{area}</Txt>
              <TextLink label="Change" underline={false} onPress={() => setArea(null)} />
            </View>
          </View>
          <View style={styles.map} accessibilityRole="image" accessibilityLabel={`Map around ${area}`}>
            <Image source={map} resizeMode="cover" style={styles.mapImage} />
            <View style={[styles.pin, { backgroundColor: c.accent, borderColor: c.surface }]} />
          </View>
          <View style={styles.field}>
            <Txt variant="label" color="inkMuted">
              Show listings within
            </Txt>
            <ChipChoice options={DISTANCES} value={distance} onChange={setDistance} />
          </View>
          <View style={styles.field}>
            <FieldLabel>How you hand things over</FieldLabel>
            <ChipChoice options={['Pickup', 'Ship']} value={handover} multi onChange={(o) => setHandover(toggle(handover, o))} />
          </View>
          <Txt color="inkMuted">
            Only your neighborhood shows on your profile. If you buy something to be shipped, your address goes only to that
            seller.
          </Txt>
        </>
      ) : (
        <>
          <View style={styles.field}>
            <Button
              label={status === 'asking' ? 'Finding your area…' : 'Use my current location'}
              block
              disabled={status === 'asking'}
              onPress={useMine}
            />
            <Txt color={status === 'denied' || status === 'failed' ? 'alert' : 'inkMuted'}>
              {status === 'denied'
                ? "Location is off for Hallola. That's fine: enter it yourself below."
                : status === 'failed'
                  ? "We couldn't work out your area here. Enter it yourself below."
                  : 'We only use your approximate area, never your exact address.'}
            </Txt>
          </View>

          <View style={styles.divider}>
            <View style={[styles.rule, { backgroundColor: c.border }]} />
            <Txt variant="caption" color="inkMuted">
              or enter it yourself
            </Txt>
            <View style={[styles.rule, { backgroundColor: c.border }]} />
          </View>

          <View style={styles.field}>
            <FieldLabel>Country</FieldLabel>
            <SelectField value={country ?? undefined} placeholder="Choose a country" onPress={() => setPicking(true)} />
          </View>
          <View style={styles.field}>
            <Input
              label="City or ZIP code"
              placeholder="Enter a city or ZIP code"
              value={city}
              onChangeText={(v) => {
                setCity(v);
                setMissing(false);
              }}
              inputProps={{ autoComplete: 'postal-code' }}
            />
            {matches.length ? (
              <View style={[styles.box, styles.list, { backgroundColor: c.surface, borderColor: c.border }]}>
                {matches.map((m, i) => (
                  <Pressable
                    key={m.name}
                    accessibilityRole="button"
                    accessibilityLabel={`${m.name}, ${m.detail}`}
                    onPress={() => {
                      setCity(m.name);
                      if (!country) setCountry('United States');
                    }}
                    style={[styles.suggestion, i > 0 && { borderTopColor: c.border, borderTopWidth: borderWidth.default }]}>
                    <Txt>{m.name}</Txt>
                    <Txt variant="caption" color="inkMuted">
                      {m.detail}
                    </Txt>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
          {missing ? (
            <Txt variant="caption" color="alert">
              Choose a country and enter a city or ZIP code, or use your current location.
            </Txt>
          ) : null}
        </>
      )}

      <Sheet visible={picking} onClose={() => setPicking(false)} title="Country">
        <Input label="Search countries" hideLabel placeholder="Search countries" value={search} onChangeText={setSearch} />
        <View>
          {COUNTRIES.filter((x) => x.toLowerCase().includes(search.trim().toLowerCase())).map((x) => (
            <Pressable
              key={x}
              accessibilityRole="button"
              aria-selected={country === x}
              onPress={() => {
                setCountry(x);
                setMissing(false);
                setPicking(false);
                setSearch('');
              }}
              style={[styles.country, { borderBottomColor: c.border }]}>
              <Txt style={styles.flex} color={country === x ? 'accentPressed' : 'ink'}>
                {x}
              </Txt>
              {country === x ? <Txt color="accentPressed">✓</Txt> : null}
            </Pressable>
          ))}
        </View>
      </Sheet>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  field: { gap: space[8] },
  box: { borderWidth: borderWidth.default, borderRadius: radius.medium },
  found: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingHorizontal: space[16], minHeight: 52 },
  map: { height: 180, borderRadius: radius.medium, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  mapImage: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  pin: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  rule: { flex: 1, height: borderWidth.default },
  list: { overflow: 'hidden' },
  suggestion: { paddingVertical: space[12], paddingHorizontal: space[16], gap: 2 },
  country: { flexDirection: 'row', alignItems: 'center', paddingVertical: space[12], borderBottomWidth: borderWidth.default },
});
