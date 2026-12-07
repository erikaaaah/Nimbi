import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, ChipChoice, DashedButton, ListingRow, Panel, TextLink, Thumb } from '@/components/app/blocks';
import { Texture } from '@/components/ds/art';

import { Button, Chip, Tag } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { makers, people, photos, type PersonId } from '@/data/hallola';

/**
 * PR8 · A maker's profile (visitor's view), and PR6 · Profile · someone who commissions (Marisol).
 */
export default function PersonProfileScreen() {
  const { id = 'rosa' } = useLocalSearchParams<{ id?: PersonId }>();
  if (id === 'marisol') return <BuyerProfile />;
  return <MakerProfile id={id} />;
}

function MakerProfile({ id }: { id: PersonId }) {
  const p = people[id];
  const first = p.name.split(' ')[0];
  const maker = makers.find((m) => m.id === id);
  const isRosa = id === 'rosa';
  const [following, setFollowing] = useState(false);
  const [tab, setTab] = useState('Work');
  const work = isRosa ? ['Costume', 'Wings', 'Pet costume', 'Costume', 'Prop'] : maker?.tags ?? ['Work'];

  return (
    <AppScreen title={p.name} tab="profile">
      <Tag kind="commission" label="Visitor's view" />
      {/* A maker's header sits on twill: the texture for maker moments. */}
      <Texture name="twill" seam style={styles.swatch}>
        <View style={styles.head}>
          <Avatar person={id} size={72} />
          <View style={styles.flex}>
            <Txt variant="headingSmall" accessibilityRole="header">
              {p.name}
            </Txt>
            <Txt variant="caption" color="inkMuted">
              {isRosa ? 'Costumes · Berkeley · Professional' : p.about}
            </Txt>
            <Txt variant="caption">{isRosa ? '4.9 ★ (31) · replies in ~3 hrs' : maker?.stats ?? ''}</Txt>
          </View>
        </View>
        <Txt>
          {isRosa
            ? "Kids' costumes, creatures and anything that glows. 14 commissions, 12 design sessions."
            : maker?.tagline ?? p.about}
        </Txt>
      </Texture>
      {isRosa ? (
        <View style={styles.wrap}>
          <Chip label="↗ Instagram" onPress={() => Linking.openURL('https://instagram.com')} />
          <Chip label="↗ TikTok" onPress={() => Linking.openURL('https://www.tiktok.com')} />
        </View>
      ) : null}
      {maker?.open ? <Tag kind="commission" label={maker.open} /> : null}
      {maker ? (
        <>
          <Button label="Request a quote" block onPress={() => router.push({ pathname: '/projects/request', params: { maker: id } })} />
          <View style={styles.row}>
            <Button label="Design it together" variant="secondary" block style={styles.flex} small onPress={() => router.push('/projects/design-together')} />
            <Button label={following ? 'Following' : 'Follow'} variant="secondary" block style={styles.flex} small onPress={() => setFollowing(!following)} />
          </View>
        </>
      ) : (
        <Button label={`Message ${first}`} block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${id}` } })} />
      )}
      <ChipChoice options={['Work', 'Projects · 5', 'Shop · 2', 'Tools · 3', 'Reviews · 31']} value={tab} onChange={setTab} />
      {isRosa && tab === 'Projects · 5' ? (
        <ListingRow imageLabel="Rainbow wings" title="Rainbow light-up wings" meta="Night parade · May · 1 of 5 pieces" href="/projects/rainbow-wings" />
      ) : null}
      <View style={styles.grid}>
        {work.map((label, i) => (
          <View key={i} style={styles.cell}>
            <Thumb image={isRosa && i === 1 ? photos.petalWings : undefined} label={label} height={110} />
          </View>
        ))}
      </View>
      {isRosa ? (
        <Panel>
          <Txt variant="label" color="inkMuted">
            Latest review
          </Txt>
          <Txt>★★★★★ &quot;The fairy wings stayed on all night and survived three hours of trick-or-treating.&quot;</Txt>
          <Txt variant="caption" color="inkMuted">
            Marisol M.
          </Txt>
          <TextLink label="All 31 reviews" underline={false} href="/profile/reviews" />
        </Panel>
      ) : null}
    </AppScreen>
  );
}

function BuyerProfile() {
  const [tab, setTab] = useState('Projects · 3');
  const [following, setFollowing] = useState(false);
  return (
    <AppScreen title="Marisol M." tab="profile">
      <View style={styles.head}>
        <Avatar person="marisol" size={72} />
        <View style={styles.flex}>
          <Txt variant="headingSmall" accessibilityRole="header">
            Marisol M.
          </Txt>
          <Txt variant="caption" color="inkMuted">
            Oakland · joined Oct 2026
          </Txt>
          <Txt variant="caption">5.0 ★ as a buyer (4)</Txt>
        </View>
      </View>
      <Txt>
        {"I’m not very crafty and I don't sew, but we have wild imaginations and lots of cool ideas! Three kids, one very impatient bulldog."}
      </Txt>
      <View style={styles.row}>
        <Button label={following ? 'Following' : 'Follow'} block style={styles.flex} onPress={() => setFollowing(!following)} />
        <Button label="Message" variant="secondary" block style={styles.flex} small onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: 'marisol' } })} />
      </View>
      <ChipChoice options={['Projects · 3', 'Collection · 7', 'Reviews']} value={tab} onChange={setTab} />
      <ListingRow imageLabel="Vigilante" title="Vigilante" meta="Halloween 2026 · 1 of 5 pieces" href="/projects/vigilante" />
      <ListingRow imageLabel="Photo needed · Mia's fairy wings on a hanger" title="Fairy wings" meta="Mia · made by Rosa Diaz" href="/projects/fairy-wings" />
      <ListingRow imageLabel="Illustration" title="Space cowboy" meta="Leo · chest plate by Sam Ortega" href="/inbox/sam" />
      <DashedButton label="+ New project · Start from an idea" onPress={() => router.push('/create/start-project')} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  swatch: { padding: space[16], gap: space[12] },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  row: { flexDirection: 'row', gap: space[8] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  cell: { width: '31.5%' },
});
