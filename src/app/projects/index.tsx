import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen, HeaderIcons } from '@/components/app/app-screen';
import { Avatar, Segmented, TextLink } from '@/components/app/blocks';
import { Button, Tag, type TagKind } from '@/components/ds/controls';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, space } from '@/constants/tokens';

type Group = 'commissioning' | 'making' | 'swaps';

type Project = {
  title: string;
  status: string;
  /** Ink = needs you or is waiting; outline = quiet news. */
  tone: Extract<TagKind, 'commission' | 'forSale'>;
  detail: string;
  href: Parameters<typeof router.push>[0];
};

const COMMISSIONING: Project[] = [
  { title: 'Fairy wings', status: 'Rosa asked a question', tone: 'commission', detail: 'For Mia · with Rosa Diaz · needed Oct 31', href: '/projects/fairy-wings' },
  { title: 'Space cowboy chest plate', status: "Waiting on Sam's quote", tone: 'commission', detail: 'For Leo · with Sam Ortega · ready Nov 21', href: '/inbox/sam' },
  { title: 'Vigilante', status: 'Rosa asked a question', tone: 'forSale', detail: 'For Marisol · chest armor by Sam, elbow pads by you', href: '/projects/vigilante' },
];
const MAKING: Project[] = [
  { title: 'Space cowboy chest plate', status: 'Quote due tonight', tone: 'commission', detail: "For Marisol's son Leo · Sam's view", href: '/requests' },
  { title: 'Elbow pads', status: '3 of 9 steps', tone: 'forSale', detail: 'For Vigilante · you are making it', href: '/projects/vigilante' },
];
const SWAPS: Project[] = [
  { title: 'Paint set for foam offcuts', status: 'Meet Sat, Nov 7 · 11:00', tone: 'forSale', detail: 'With Dev Patel · Fruitvale BART', href: '/market/swap/agreed' },
];

const FIT_MODELS = ['Marisol M', 'Mia', 'Leo', 'Lola'];

/** J1 · Projects (Figma v3): everything you have going on, by what you're doing. */
export default function ProjectsScreen() {
  const [group, setGroup] = useState<Group>('commissioning');
  const items = group === 'commissioning' ? COMMISSIONING : group === 'making' ? MAKING : SWAPS;
  return (
    <AppScreen title="Projects" tab="projects" home right={<HeaderIcons />}>
      <Stack.Screen options={{ animation: 'none' }} />
      <Segmented
        options={[
          { value: 'commissioning', label: 'Commissioning · 3' },
          { value: 'making', label: 'Making · 4' },
          { value: 'swaps', label: 'Swaps · 1' },
        ]}
        value={group}
        onChange={setGroup}
      />

      <FitModelsCard />

      {items.map((p) => (
        <ProjectCard key={p.title + p.status} {...p} />
      ))}

      <Button label="+ Start a project" block onPress={() => router.push('/create/start-project')} />
      <View style={styles.center}>
        <TextLink label="Share work, a listing or a tutorial ›" underline={false} href="/create" />
      </View>
      <Txt variant="caption" color="inkMuted">
        {"Everything you have going on lives here: what you've commissioned, what you're making for others, and swaps. Messages are in Inbox, top right."}
      </Txt>
    </AppScreen>
  );
}

function FitModelsCard() {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Your fit models: Marisol, Mia, Leo and Lola. Manage"
      onPress={() => router.push('/fit-models')}
      {...handlers}
      style={[
        styles.fit,
        { backgroundColor: state === 'pressed' ? c.subtle : c.surface, borderColor: state === 'hover' ? c.inkMuted : c.border },
      ]}>
      <View style={[styles.flex, styles.fitText]}>
        <Txt variant="bodyStrong">Your fit models</Txt>
        <View style={styles.people}>
          {FIT_MODELS.map((name, i) => (
            <View key={name} style={i < FIT_MODELS.length - 1 && styles.overlap}>
              <Avatar name={name} size={30} />
            </View>
          ))}
        </View>
        <Txt variant="caption" color="inkMuted">
          Marisol, Mia, Leo and Lola · measurements ready to share
        </Txt>
      </View>
      <Txt variant="caption" color="accentPressed" style={styles.medium}>
        Manage ›
      </Txt>
    </Pressable>
  );
}

function ProjectCard({ title, status, tone, detail, href }: Project) {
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
        { backgroundColor: state === 'pressed' ? c.subtle : c.background, borderColor: state === 'hover' ? c.inkMuted : c.border },
      ]}>
      <View style={styles.top}>
        <Txt variant="bodyStrong" style={styles.flex}>
          {title}
        </Txt>
        <Tag kind={tone} label={status} />
      </View>
      <Txt variant="caption" color="inkMuted">
        {detail}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center' },
  medium: { fontFamily: font.textMedium },
  fit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    paddingHorizontal: 14,
    paddingVertical: space[12],
    borderRadius: radius.large,
    borderWidth: borderWidth.default,
  },
  fitText: { gap: 6 },
  people: { flexDirection: 'row' },
  overlap: { marginRight: -6 },
  card: { borderRadius: 12, borderWidth: borderWidth.default, padding: space[16], gap: 6 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: space[8] },
});
