import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { AppScreen, HeaderIcons } from '@/components/app/app-screen';
import { ChipChoice, SectionHead } from '@/components/app/blocks';
import { FeatureCard, ListingItem, MakerCard } from '@/components/app/market';
import { listings, makers, photos } from '@/data/hallola';

const SHOW = ['All', 'For sale', 'Commission', 'Swap', 'Free'] as const;
type Show = (typeof SHOW)[number];

/**
 * M1 · Market, and its filtered views: M1b For sale, M1c Makers taking commissions, M1s Swap or free.
 * Reached from Discover (Shop the Market) since v3 dropped the Market tab. Its search opens on Buy or swap.
 */
export default function MarketScreen() {
  const params = useLocalSearchParams<{ show?: Show }>();
  const [show, setShow] = useState<Show>(params.show ?? 'All');

  const forSale = listings.filter((l) => l.kind === 'For sale' && l.section === 'collections' && l.id !== 'foam-clay');
  const swaps = listings.filter((l) => l.kind !== 'For sale' && (show !== 'Swap' || l.kind === 'Swap') && (show !== 'Free' || l.kind === 'Free'));

  return (
    <AppScreen
      title="Market"
      tab="discover"
      right={<HeaderIcons searchHref={{ pathname: '/discover/search', params: { scope: 'Buy or swap' } }} />}>
      <Stack.Screen options={{ animation: 'none' }} />
      <ChipChoice options={[...SHOW]} value={show} onChange={(o) => setShow(o as Show)} />

      {show === 'All' ? (
        <>
          <SectionHead title="All listings" action="Filter" onAction={() => setShow('For sale')} />
          <SectionHead title="Commissions open" />
          <FeatureCard
            image={photos.petalWings}
            imageLabel="Rosa's petal wings"
            tag="Commission"
            tagKind="commission"
            title="Rosa Diaz"
            lines={['Costumes, creatures and anything that glows', 'Berkeley', '3 slots in Nov', 'Made in 2–3 weeks', 'ready by Oct 28 if you order today']}
            price="$150–$400"
            href={{ pathname: '/market/maker/[id]', params: { id: 'rosa' } }}
          />
          <SectionHead title="From makers' collections" />
          {forSale.map((l) => (
            <ListingItem key={l.id} listing={l} />
          ))}
          <SectionHead title="Swaps nearby" />
          {listings
            .filter((l) => l.kind === 'Swap')
            .map((l) => (
              <ListingItem key={l.id} listing={l} />
            ))}
        </>
      ) : null}

      {show === 'For sale' ? (
        <>
          <SectionHead title={`${forSale.length} listings`} action="Filter" />
          <SectionHead title="From makers' collections" />
          {forSale.map((l) => (
            <ListingItem key={l.id} listing={l} />
          ))}
        </>
      ) : null}

      {show === 'Commission' ? (
        <>
          <SectionHead title={`${makers.length} makers`} action="Filter" />
          <SectionHead title="Makers taking commissions" />
          {makers.map((m) => (
            <MakerCard key={m.id} maker={m} />
          ))}
        </>
      ) : null}

      {show === 'Swap' || show === 'Free' ? (
        <>
          <SectionHead title={`${swaps.length} listings`} action="Filter" />
          <SectionHead title="Swap or free" />
          {swaps.map((l) => (
            <ListingItem key={l.id} listing={l} />
          ))}
        </>
      ) : null}
    </AppScreen>
  );
}
