import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar, Panel, TextLink } from '@/components/app/blocks';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { people, type PersonId } from '@/data/hallola';

const ADVISORS: { id: PersonId; skills: string; reply: string }[] = [
  { id: 'rosa', skills: "Sewing, glow and LED, kids' costumes", reply: 'Usually replies in about 3 hours' },
  { id: 'sam', skills: 'Foam armor, props, weathering', reply: 'Usually replies within a day' },
  { id: 'dani', skills: 'Wigs and styling', reply: 'Usually replies in a few hours' },
  { id: 'ana', skills: 'Wings, creatures, leatherwork', reply: 'Usually replies within a day' },
];

/** AQ1 · Ask for advice: pick a maker who answers questions. Asking is free. */
export default function AskAdviceScreen() {
  return (
    <AppScreen title="Ask for advice" tab="post">
      <Txt variant="heading" accessibilityRole="header">
        Who would you like to ask?
      </Txt>
      <Txt color="inkMuted">
        {"Makers who answer questions. Asking is free, and you can attach a photo of what you're working on."}
      </Txt>
      {ADVISORS.map((a) => (
        <Panel key={a.id} style={styles.row}>
          <Avatar person={a.id} size={44} />
          <View style={styles.flex}>
            <Txt variant="bodyStrong">{people[a.id].name}</Txt>
            <Txt variant="caption" color="inkMuted">
              {a.skills}
            </Txt>
            <Txt variant="caption" color="inkMuted">
              {a.reply}
            </Txt>
          </View>
          <TextLink
            label="Ask ›"
            underline={false}
            onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${a.id}` } })}
          />
        </Panel>
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
});
