import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice } from '@/components/app/blocks';
import { Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';

const REQUESTS = [
  { title: 'Fairy wings · for Mia', status: 'New', group: 'New · 1', detail: 'Marisol M. · needed Fri, Oct 31 · budget $150–$250', open: true },
  { title: 'Fox ears and tail', status: 'Question sent', group: 'Waiting on them · 2', detail: 'Nico S. · needed Nov 14 · plan only' },
  { title: 'Dragon hoodie', status: 'Quote sent', group: 'Waiting on them · 2', detail: 'Theo R. · needed Nov 30' },
  { title: 'Pumpkin costume plan for Meatball', status: 'New', group: 'New · 1', detail: 'Jordan Lee · plan only · needed Oct 25' },
];

/** K1 · Requests (Rosa's view): who's asked you to make something, and where each one is. */
export default function RequestsScreen() {
  const { c } = useTheme();
  const [group, setGroup] = useState<string | null>(null);
  return (
    <AppScreen title="Requests" tab="projects">
      <Tag kind="commission" label="Rosa's view" />
      <ChipChoice options={['New · 1', 'Waiting on them · 2', 'Active · 3']} value={group} onChange={(g) => setGroup(group === g ? null : g)} />
      {group?.startsWith('Active') ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/requests/active')} style={[styles.card, { borderColor: c.border, backgroundColor: c.surface }]}>
          <Txt variant="headingSmall">Fairy wings</Txt>
          <Tag kind="project" label="Making it" />
          <Txt variant="caption" color="inkMuted">
            For Marisol M. · ready Wed, Oct 29
          </Txt>
        </Pressable>
      ) : (
        REQUESTS.filter((r) => !group || r.group === group).map((r) => (
          <Pressable
            key={r.title}
            accessibilityRole="button"
            accessibilityLabel={`${r.title}. ${r.status}. ${r.detail}`}
            onPress={() => (r.open ? router.push('/requests/detail') : undefined)}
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
