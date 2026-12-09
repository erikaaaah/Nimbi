import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice } from '@/components/app/blocks';
import { Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';
import { useMyProfile } from '@/lib/my-profile';

type Request = { title: string; status: string; group: 'New' | 'Waiting on them'; detail: string; href?: Href };

const REQUESTS: Request[] = [
  { title: 'Fairy wings · for Mia', status: 'New', group: 'New', detail: 'Marisol M. · needed Fri, Oct 31 · budget $150–$250', href: '/requests/detail' },
  { title: 'Fox ears and tail', status: 'Question sent', group: 'Waiting on them', detail: 'Nico S. · needed Nov 14 · plan only' },
  { title: 'Dragon hoodie', status: 'Quote sent', group: 'Waiting on them', detail: 'Theo R. · needed Nov 30' },
  { title: 'Pumpkin costume plan for Meatball', status: 'New', group: 'New', detail: 'Jordan Lee · plan only · needed Oct 25' },
];

/** Placeholder request shown only to signed-in accounts, until requests are stored per account. "Domino" is a stand-in name. */
const DOMINO_REQUEST: Request = { title: 'Vigilante cosplay', status: 'New', group: 'New', detail: 'Domino · new request · moodboard attached', href: '/requests/vigilante' };

/** K1 · Requests (Rosa's view): who's asked you to make something, and where each one is. */
export default function RequestsScreen() {
  const { c } = useTheme();
  const { signedIn } = useMyProfile();
  const [group, setGroup] = useState<string | null>(null);
  const list = signedIn ? [DOMINO_REQUEST, ...REQUESTS] : REQUESTS;
  const label = (g: Request['group']) => `${g} · ${list.filter((r) => r.group === g).length}`;
  return (
    <AppScreen title="Requests" tab="projects">
      <Tag kind="commission" label="Rosa's view" />
      <ChipChoice options={[label('New'), label('Waiting on them'), 'Active · 3']} value={group} onChange={(g) => setGroup(group === g ? null : g)} />
      {group?.startsWith('Active') ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/requests/active')} style={[styles.card, { borderColor: c.border, backgroundColor: c.surface }]}>
          <Txt variant="headingSmall">Fairy wings</Txt>
          <Tag kind="project" label="Making it" />
          <Txt variant="caption" color="inkMuted">
            For Marisol M. · ready Wed, Oct 29
          </Txt>
        </Pressable>
      ) : (
        list.filter((r) => !group || label(r.group) === group).map((r) => (
          <Pressable
            key={r.title}
            accessibilityRole="button"
            accessibilityLabel={`${r.title}. ${r.status}. ${r.detail}`}
            onPress={() => (r.href ? router.push(r.href) : undefined)}
            style={[styles.card, { borderColor: c.border, backgroundColor: c.surface }]}>
            <Txt variant="headingSmall">{r.title}</Txt>
            <Tag kind={r.status === 'New' ? 'new' : 'forSale'} label={r.status} />
            <Txt variant="caption" color="inkMuted">
              {r.detail}
            </Txt>
          </Pressable>
        ))
      )}
      <Txt variant="caption" color="inkMuted">
        {'Requests only come from people who chose you. Reply within 2 days to keep your "replies quickly" badge.'}
      </Txt>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.large, borderWidth: borderWidth.default, padding: space[16], gap: space[4], alignItems: 'flex-start' },
});
