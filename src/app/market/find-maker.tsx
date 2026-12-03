import { router } from 'expo-router';

import { AppScreen, BarLink } from '@/components/app/app-screen';
import { SectionHead, TextLink } from '@/components/app/blocks';
import { MakerCard } from '@/components/app/market';
import { Txt } from '@/components/ds/theme';
import { makerById } from '@/data/hallola';

/** M1p · Find a maker for one piece of a project (Vigilante's escrima sticks). */
export default function FindMakerScreen() {
  return (
    <AppScreen
      title="Market"
      tab="market"
      right={
        <>
          <BarLink label="Search" href="/discover/search" />
          <BarLink label="Inbox · 2" href="/inbox" strong />
        </>
      }>
      <Txt variant="heading" accessibilityRole="header">
        Find a maker for your escrima sticks
      </Txt>
      <Txt color="inkMuted">Vigilante · needed by Fri, Oct 24 · showing makers who do props and foam</Txt>
      <SectionHead title="Good matches" />
      <MakerCard maker={makerById('sam')} />
      <MakerCard maker={makerById('ana')} />
      <TextLink
        label="See all makers taking commissions ›"
        underline={false}
        onPress={() => router.push({ pathname: '/market', params: { show: 'Commission' } })}
      />
    </AppScreen>
  );
}
