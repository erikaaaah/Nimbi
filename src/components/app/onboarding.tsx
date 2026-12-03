import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { WorkroomPattern } from '@/components/ds/brand';
import { Button, Input, OptionCard, PhotoTile } from '@/components/ds/controls';
import { TopBar } from '@/components/ds/navigation';
import { DsScreen } from '@/components/ds/screen';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';

import { TextLink, toggle } from './blocks';

/** One onboarding question: "2 of 7", a heading, a line of help, the answers, Next and Skip. */
export function OnboardingStep({
  step,
  title,
  help,
  children,
  next,
  canNext = true,
  skip,
  nextLabel = 'Next',
}: {
  step?: string;
  title: string;
  help?: string;
  children?: ReactNode;
  next: () => void;
  canNext?: boolean;
  skip?: () => void;
  nextLabel?: string;
}) {
  return (
    <DsScreen background={<WorkroomPattern />} topBar={<TopBar title={step ?? ''} onBack={() => router.back()} />}>
      <View style={styles.head}>
        <Txt variant="heading" accessibilityRole="header">
          {title}
        </Txt>
        {help ? <Txt color="inkMuted">{help}</Txt> : null}
      </View>
      {children}
      <Button label={nextLabel} block disabled={!canNext} onPress={next} />
      {skip ? <TextLink center label="Skip" tone="ink" onPress={skip} /> : null}
    </DsScreen>
  );
}

/** Pick-any option cards (O4) or pick-one (O5). */
export function OptionList({
  options,
  value,
  onChange,
  multi,
}: {
  options: { title: string; body: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  multi?: boolean;
}) {
  return (
    <View style={styles.list}>
      {options.map((o) => (
        <OptionCard
          key={o.title}
          title={o.title}
          description={o.body}
          selected={value.includes(o.title)}
          onPress={() => onChange(multi ? toggle(value, o.title) : [o.title])}
        />
      ))}
    </View>
  );
}

const CRAFTS = ['Sewing', 'Foam and armor', 'Props', 'Wigs', 'Clay and sculpting', 'Painting', 'Lights and LEDs', 'Leatherwork'];

/** O5b and O5c: craft photo tiles, plus "search, or type your own" for anything not listed. */
export function CraftPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState('');
  const extra = value.filter((v) => !CRAFTS.includes(v));
  const all = [...CRAFTS, ...extra];
  const shown = text.trim() ? all.filter((c) => c.toLowerCase().includes(text.trim().toLowerCase())) : all;
  const rows = [];
  for (let i = 0; i < shown.length; i += 2) rows.push(shown.slice(i, i + 2));
  return (
    <>
      <View style={styles.grid}>
        {rows.map((row) => (
          <View key={row[0]} style={styles.row}>
            {row.map((c) => (
              <PhotoTile key={c} label={c} selected={value.includes(c)} onPress={() => onChange(toggle(value, c))} fill />
            ))}
            {row.length === 1 ? <View style={styles.flex} /> : null}
          </View>
        ))}
      </View>
      <Input
        label="Search, or type your own"
        placeholder="⌕ Search, or type your own"
        value={text}
        onChangeText={setText}
        inputProps={{
          returnKeyType: 'done',
          onSubmitEditing: () => {
            const t = text.trim();
            if (t && !all.some((c) => c.toLowerCase() === t.toLowerCase())) onChange([...value, t]);
            setText('');
          },
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { gap: space[8] },
  list: { gap: space[12] },
  grid: { gap: space[12] },
  row: { flexDirection: 'row', gap: space[12] },
});
