import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen, BarLink } from '@/components/app/app-screen';
import { ChipChoice, DashedButton, Panel, TextLink } from '@/components/app/blocks';
import { Tag } from '@/components/ds/controls';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';

type Group = 'Commissioning · 3' | 'Making · 4' | 'Swaps · 1';

const COMMISSIONING = [
  { title: 'Fairy wings', status: 'Rosa asked a question', detail: 'For Mia · with Rosa Diaz · needed Oct 31', href: '/projects/fairy-wings' as const, attention: true },
  { title: 'Space cowboy chest plate', status: "Waiting on Sam's quote", detail: 'For Leo · with Sam Ortega · ready Nov 21', href: '/inbox/sam' as const },
  { title: 'Vigilante', status: '1 of 5 pieces done', detail: 'For Marisol · chest armor by Sam, elbow pads by you', href: '/projects/vigilante' as const },
];
const MAKING = [
  { title: 'Space cowboy chest plate', status: 'Request · quote due tonight', detail: "For Marisol's son Leo · Sam's view", href: '/requests' as const },
  { title: 'Elbow pads', status: '3 of 9 steps', detail: 'For Vigilante · you are making it', href: '/projects/vigilante' as const },
];
const SWAPS = [{ title: 'Paint set for foam offcuts', status: 'Meet Sat, Nov 7 · 11:00', detail: 'With Dev Patel · Fruitvale BART', href: '/market/swap/agreed' as const }];

/** J1 · Projects: everything you have going on, by what you're doing. */
export default function ProjectsScreen() {
  const [group, setGroup] = useState<Group>('Commissioning · 3');
  const items = group.startsWith('Commissioning') ? COMMISSIONING : group.startsWith('Making') ? MAKING : SWAPS;
  return (
    <AppScreen title="Projects" tab="projects" home right={<BarLink label="Inbox · 2" href="/inbox" strong />}>
      <Stack.Screen options={{ animation: 'none' }} />
      <ChipChoice options={['Commissioning · 3', 'Making · 4', 'Swaps · 1']} value={group} onChange={(g) => setGroup(g as Group)} />

      <Panel style={styles.fit}>
        <View style={styles.flex}>
          <Txt variant="bodyStrong">Your fit models</Txt>
          <Txt variant="caption" color="inkMuted">
            Marisol, Mia, Leo and Lola · measurements ready to share
          </Txt>
        </View>
        <TextLink label="Manage ›" underline={false} href="/fit-models" />
      </Panel>

      {items.map((p) => (
        <ProjectRow key={p.title + p.status} {...p} />
      ))}

      <DashedButton label="+ Start a project" onPress={() => router.push('/create/start-project')} />
      <Txt variant="caption" color="inkMuted">
        {"Everything you have going on lives here: what you've commissioned, what you're making for others, and swaps. Messages are in Inbox, top right."}
      </Txt>
    </AppScreen>
  );
}

function ProjectRow({
  title,
  status,
  detail,
  href,
  attention,
}: {
  title: string;
  status: string;
  detail: string;
  href: Parameters<typeof router.push>[0];
  attention?: boolean;
}) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${status}. ${detail}`}
      onPress={() => router.push(href)}
      {...handlers}
      style={[
        styles.card,
        { backgroundColor: state === 'pressed' ? c.subtle : c.surface, borderColor: state === 'hover' ? c.inkMuted : c.border },
      ]}>
      <Txt variant="headingSmall">{title}</Txt>
      {attention ? <Tag kind="new" label={status} /> : <Txt variant="bodyStrong">{status}</Txt>}
      <Txt variant="caption" color="inkMuted">
        {detail}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fit: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  card: { borderRadius: radius.large, borderWidth: borderWidth.default, padding: space[16], gap: space[4], alignItems: 'flex-start' },
});
