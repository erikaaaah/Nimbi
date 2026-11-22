import { router, useLocalSearchParams, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Pill, TopBar } from '@/components/top-bar';
import { Body, Button, Card, Eyebrow, Placeholder, Screen, Small, Title } from '@/components/ui';
import { Colors, Radius, Spacing, Type } from '@/constants/theme';
import { estimate, nextActions, simplifyOptions } from '@/data/mock';

/** 09 · Your plan. The three numbers (time, cost, skill gaps), then what to do next. */
export default function PlanScreen() {
  const { version } = useLocalSearchParams<{ version?: string }>();
  const applied = simplifyOptions.find((o) => o.name === version);

  const time = applied ? applied.hours : estimate.time.value;
  const cost = applied ? applied.cost : estimate.cost.value;

  return (
    <Screen header={<TopBar title="Your plan" />}>
      <View style={styles.readRow}>
        <Pill label="read this page" inverted />
      </View>
      <Placeholder caption="The design on Leo, with the three numbers written on it" height={300} />
      <Title>A plan for making it your way</Title>
      <Body>
        Use the directions yourself or send the same design and fit information to a maker. Review the estimate
        before choosing.
      </Body>
      {applied ? <Small>{`Applied: ${applied.name}. The original stays saved.`}</Small> : null}
      <Small>Tap a number to see three ways to move it: cheaper, faster, or easier.</Small>

      <View style={styles.numbers}>
        <NumberTile label={estimate.time.label} value={time} note={estimate.time.note} action="tap to change" href="/design/simplify" />
        <NumberTile label={estimate.cost.label} value={cost} note={estimate.cost.note} action="tap to change" href="/design/simplify" />
        <NumberTile
          label={estimate.skillGaps.label}
          value={estimate.skillGaps.value}
          note={estimate.skillGaps.note}
          action="tap to see choices"
          href="/design/skill-gap"
        />
      </View>

      <Card title="1 step needs machine sewing" dashed>
        <Small>You marked it as something you want to learn. Learn it, design around it, or hand that one step to a maker.</Small>
        <Button label="See your choices" variant="secondary" onPress={() => router.push('/design/skill-gap')} style={styles.inlineButton} />
      </Card>

      <Card title="Your plan notes" subtitle="Movement, comfort, fit, and tool recommendations appear here, based on what you tell the assistant." />

      <Eyebrow>What you’d need</Eyebrow>
      <Card
        title="Your materials list"
        subtitle="Materials and possible substitutions will be generated from your design and the tools or supplies you choose to add."
      />

      <Eyebrow>What would you like to do next?</Eyebrow>
      {nextActions.map((a) => (
        <Button
          key={a.name}
          label={a.name}
          sublabel={a.hint}
          variant={'primary' in a && a.primary ? 'primary' : 'secondary'}
          onPress={'href' in a ? () => router.push(a.href as Href) : undefined}
        />
      ))}
    </Screen>
  );
}

function NumberTile({
  label,
  value,
  note,
  action,
  href,
}: {
  label: string;
  value: string;
  note: string;
  action: string;
  href: Href;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}. ${note}. ${action}`}
      onPress={() => router.push(href)}
      style={({ pressed }) => [styles.tile, pressed && { opacity: 0.6 }]}>
      <Text style={styles.tileLabel}>{label.toUpperCase()}</Text>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.tileNote}>{note}</Text>
      <Text style={styles.tileAction}>{action}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  readRow: { alignItems: 'flex-end' },
  numbers: { flexDirection: 'row', gap: Spacing.two },
  tile: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.small,
    padding: Spacing.two,
    gap: Spacing.one,
  },
  tileLabel: { ...Type.eyebrow, color: Colors.textSecondary },
  tileValue: { ...Type.heading, color: Colors.text },
  tileNote: { fontSize: 11, lineHeight: 15, color: Colors.textSecondary },
  tileAction: { fontSize: 11, lineHeight: 15, color: Colors.text, textDecorationLine: 'underline' },
  inlineButton: { alignSelf: 'flex-start', marginTop: Spacing.two },
});
