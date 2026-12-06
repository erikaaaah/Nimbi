import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { Avatar } from '@/components/app/blocks';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, space } from '@/constants/tokens';
import { people, type PersonId } from '@/data/hallola';

const ADVISORS: { id: PersonId; skills: string; reply: string }[] = [
  { id: 'rosa', skills: "Sewing, glow and LED, kids' costumes", reply: 'Usually replies in about 3 hours' },
  { id: 'sam', skills: 'Foam armor, props, weathering', reply: 'Usually replies within a day' },
  { id: 'dani', skills: 'Wigs and styling', reply: 'Usually replies in a few hours' },
  { id: 'ana', skills: 'Wings, creatures, leatherwork', reply: 'Usually replies within a day' },
];

/** AQ1 · Ask for advice: pick a maker who answers questions. Asking is free. The whole card is the tap target. */
export default function AskAdviceScreen() {
  const { c } = useTheme();
  return (
    <AppScreen title="Ask for advice" gap={space[12]}>
      <Txt variant="heading" accessibilityRole="header">
        Who would you like to ask?
      </Txt>
      <Txt variant="caption" color="inkMuted">
        {"Makers who answer questions. Asking is free, and you can attach a photo of what you're working on."}
      </Txt>
      <View style={styles.list}>
        {ADVISORS.map((a) => (
          <Pressable
            key={a.id}
            accessibilityRole="button"
            accessibilityLabel={`Ask ${people[a.id].name}. ${a.skills}. ${a.reply}`}
            onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${a.id}` } })}
            style={({ pressed }) => [
              styles.card,
              { backgroundColor: pressed ? c.subtle : c.surface, borderColor: c.border },
            ]}>
            <Avatar person={a.id} size={44} />
            <View style={styles.text}>
              <Txt variant="bodyStrong">{people[a.id].name}</Txt>
              <Txt variant="caption" color="inkMuted">
                {a.skills}
              </Txt>
              <Txt variant="caption" color="inkMuted">
                {a.reply}
              </Txt>
            </View>
            <Txt variant="caption" color="accentPressed" style={styles.ask}>
              Ask ›
            </Txt>
          </Pressable>
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space[12] },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    padding: 14,
    borderRadius: radius.large,
    borderWidth: borderWidth.default,
  },
  text: { flex: 1, gap: 2 },
  ask: { fontFamily: font.textMedium },
});
