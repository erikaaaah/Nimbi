import { type Href } from 'expo-router';
import { useState } from 'react';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, ListingRow } from '@/components/app/blocks';

const ITEMS: { title: string; kind: 'Commission' | 'Order' | 'Swap'; status: string; label: string; href: Href }[] = [
  { title: 'Fairy wings for Mia', kind: 'Commission', status: 'Delivered · confirm it arrived', label: 'Wings', href: '/projects/delivered' },
  { title: '1960s velvet, 3 yd', kind: 'Order', status: 'Arriving Fri', label: 'Fabric', href: '/market/order-placed' },
  { title: 'EVA foam offcuts', kind: 'Swap', status: 'Done · reviewed', label: 'Materials', href: '/market/swap/agreed' },
  { title: 'Vigilante escrima sticks for Marisol', kind: 'Commission', status: 'In progress · ready Nov 21', label: 'Prop', href: '/projects/vigilante' },
];

/** AC5 · Purchases and orders. */
export default function PurchasesScreen() {
  const [show, setShow] = useState('All');
  const map: Record<string, string> = { Commissions: 'Commission', Orders: 'Order', Swaps: 'Swap' };
  return (
    <AppScreen title="Purchases" tab="profile">
      <ChipChoice options={['All', 'Commissions', 'Orders', 'Swaps']} value={show} onChange={setShow} />
      {ITEMS.filter((i) => show === 'All' || i.kind === map[show]).map((i) => (
        <ListingRow
          key={i.title}
          imageLabel={i.label}
          tag={i.kind}
          tagKind={i.kind === 'Commission' ? 'commission' : 'forSale'}
          title={i.title}
          meta={i.status}
          href={i.href}
        />
      ))}
    </AppScreen>
  );
}
