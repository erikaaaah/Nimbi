import { router } from 'expo-router';

import { AppScreen, HeaderIcons } from '@/components/app/app-screen';
import { SectionHead, TextLink } from '@/components/app/blocks';
import { MakerCard } from '@/components/app/market';
import { Txt } from '@/components/ds/theme';
import { makerById } from '@/data/hallola';

/** M1p · Find a maker for one piece of a project (Leo's space cowboy chest plate). */
export default function FindMakerScreen() {
  return (
    <AppScreen
      title="Market"
      tab="discover"
      right={<HeaderIcons />}>
      <Txt variant="heading" accessibilityRole="header">
        Find a maker for your chest plate
      </Txt>
      <Txt color="inkMuted">Space cowboy · needed by Fri, Oct 24 · showing makers who do props and foam</Txt>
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
