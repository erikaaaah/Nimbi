import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppScreen, HeaderIcons } from '@/components/app/app-screen';
import { Avatar, Segmented, TextLink } from '@/components/app/blocks';
import { Button, Tag, type TagKind } from '@/components/ds/controls';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, space } from '@/constants/tokens';
import { useMyFitModels } from '@/lib/my-fit-models';
import { useMyProjects, type MyProject } from '@/lib/my-projects';

type Group = 'commissioning' | 'making' | 'swaps';

type Project = {
  title: string;
  status: string;
  /** Ink = needs you or is waiting; outline = quiet news. */
  tone: Extract<TagKind, 'commission' | 'forSale'>;
  detail: string;
  href: Parameters<typeof router.push>[0];
  /** A finished photo, shown across the top of the card. */
  photo?: string;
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


const HOW_LABEL: Record<string, string> = { Commission: 'commission', Me: 'you make', Buy: 'buy', Swap: 'swap', Collaborate: 'together', 'Not decided': 'not decided' };

/** One of your own projects as a card: commissioned pieces put it under Commissioning, else Making. */
function toCard(p: MyProject, whoName?: string): Project & { group: Group } {
  const n = p.pieces.length;
  const commissioned = p.pieces.filter((x) => x.how === 'Commission').length;
  const pieces = n ? p.pieces.map((x) => `${x.name} (${HOW_LABEL[x.how]})`).join(', ') : 'No pieces yet';
  return {
    title: p.name,
    status: p.finished ? 'Finished' : n ? `${n} piece${n === 1 ? '' : 's'}` : 'Just started',
    photo: p.finished?.photos[0],
    tone: 'forSale',
    detail: `${whoName ? `For ${whoName} · ` : ''}${pieces}`,
    href: { pathname: '/projects/look-board', params: { fresh: '1', project: p.id, name: p.name, model: p.who ?? '', pieces: p.pieces.map((x) => x.name).join('|') } },
    group: commissioned ? 'commissioning' : 'making',
  };
}

/**
 * J1 · Projects (Figma v3): everything you have going on, by what you're doing.
 * Signed in, it shows only what you've made here, so a new account starts blank.
 * Signed out, it shows the demo family from the Figma screens.
 */
export default function ProjectsScreen() {
  const [group, setGroup] = useState<Group>('commissioning');
  const fit = useMyFitModels();
  const mine = useMyProjects();
  const demo = fit.demo;
  const own = mine.projects.map((p) => toCard(p, fit.models.find((m) => m.id === p.who)?.name));
  const lists: Record<Group, Project[]> = demo
    ? { commissioning: COMMISSIONING, making: MAKING, swaps: SWAPS }
    : { commissioning: own.filter((x) => x.group === 'commissioning'), making: own.filter((x) => x.group === 'making'), swaps: [] };
  const counts = demo ? { commissioning: 3, making: 4, swaps: 1 } : { commissioning: lists.commissioning.length, making: lists.making.length, swaps: 0 };
  const items = lists[group];
  const empty: Record<Group, string> = {
    commissioning: 'Nothing commissioned yet. Start a project and choose "Commission it" for a piece, or request a quote from a maker.',
    making: "Nothing you're making yet. Start a project, or take on a commission.",
    swaps: 'No swaps yet. Find something to trade on the Market.',
  };
  return (
    <AppScreen title="Projects" tab="projects" home right={<HeaderIcons />}>
      <Stack.Screen options={{ animation: 'none' }} />
      <Segmented
        options={[
          { value: 'commissioning', label: `Commissioning · ${counts.commissioning}` },
          { value: 'making', label: `Making · ${counts.making}` },
          { value: 'swaps', label: `Swaps · ${counts.swaps}` },
        ]}
        value={group}
        onChange={setGroup}
      />

      <FitModelsCard names={fit.models.map((m) => m.name)} photos={fit.models.map((m) => m.photo)} />

      {items.map((p) => (
        <ProjectCard key={p.title + p.status + p.detail} {...p} />
      ))}
      {!demo && fit.ready && mine.ready && items.length === 0 ? (
        <Txt color="inkMuted" style={styles.empty}>
          {empty[group]}
        </Txt>
      ) : null}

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

/** Mia; Mia and Leo; Marisol, Mia, Leo and Lola. */
const listNames = (n: string[]) => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`);

function FitModelsCard({ names, photos }: { names: string[]; photos: (string | undefined)[] }) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={names.length ? `Your fit models: ${listNames(names)}. Manage` : 'Add a fit model'}
      onPress={() => router.push('/fit-models')}
      {...handlers}
      style={[
        styles.fit,
        { backgroundColor: state === 'pressed' ? c.subtle : c.surface, borderColor: state === 'hover' ? c.inkMuted : c.border },
      ]}>
      <View style={[styles.flex, styles.fitText]}>
        <Txt variant="bodyStrong">Your fit models</Txt>
        {names.length ? (
          <View style={styles.people}>
            {names.map((name, i) => (
              <View key={name + i} style={i < names.length - 1 && styles.overlap}>
                <Avatar name={name} uri={photos[i]} size={30} />
              </View>
            ))}
          </View>
        ) : null}
        <Txt variant="caption" color="inkMuted">
          {names.length
            ? `${listNames(names)} · measurements ready to share`
            : 'Add the people (and pets) you make costumes for, so makers get the right measurements.'}
        </Txt>
      </View>
      <Txt variant="caption" color="accentPressed" style={styles.medium}>
        {names.length ? 'Manage ›' : 'Add ›'}
      </Txt>
    </Pressable>
  );
}

function ProjectCard({ title, status, tone, detail, href, photo }: Project) {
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
      {photo ? <Image source={{ uri: photo }} style={styles.finished} resizeMode="cover" accessibilityLabel={`${title}, finished`} /> : null}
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
  finished: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.medium },
  center: { alignItems: 'center' },
  empty: { textAlign: 'center', paddingVertical: space[16] },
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
