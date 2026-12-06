import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import {
  Avatar,
  Byline,
  ChipChoice,
  ChoiceCard,
  DashedButton,
  FieldLabel,
  Panel,
  SelectField,
  TextLink,
  Thumb,
} from '@/components/app/blocks';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { Sheet } from '@/components/app/sheet';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { fitModelById, fitModels, lookBoards, people, type PersonId } from '@/data/hallola';

const REPLIES: Partial<Record<PersonId, string>> = { rosa: 'Usually replies in about 3 hours', sam: 'Usually replies within a day' };

/**
 * C1 · Request a quote, with its states: who it's for (C1b), photos added (C1p, C1a), a look board
 * attached (LB1, C1l), and the version for Sam (C1s…).
 */
export default function RequestQuoteScreen() {
  const { maker = 'rosa' } = useLocalSearchParams<{ maker?: PersonId }>();
  const name = people[maker].name;
  const first = name.split(' ')[0];
  const { c } = useTheme();

  const [what, setWhat] = useState('Make it for me');
  const forSam = maker === 'sam';
  const [who, setWho] = useState(forSam ? 'marisol' : 'mia');
  const [idea, setIdea] = useState(
    forSam
      ? 'Two lightweight escrima sticks for my Vigilante costume, black with blue grip tape. They need to be convention-safe.'
      : 'Fairy wings that sparkle, teal and lavender, light enough to wear all night. The rest needs to be warm for trick-or-treating.',
  );
  const [board, setBoard] = useState<string | null>(null);
  const [extra, setExtra] = useState<string[]>([]);
  const picker = usePhotoPicker({ title: 'Add a photo or drawing', multiple: true, onPicked: (more) => setExtra((e) => [...e, ...more]) });
  const [deadline, setDeadline] = useState(forSam ? 'Fri, Oct 24' : 'Fri, Oct 21');
  const [budget, setBudget] = useState('$150–$250');
  const [sheet, setSheet] = useState<'who' | 'board' | null>(null);

  const model = fitModelById(who);
  const attached = lookBoards.find((b) => b.id === board);

  return (
    <AppScreen title="Request a quote" tab="projects">
      <Byline person={maker} prefix="To" detail={REPLIES[maker] ?? 'Usually replies within a day'} />

      <FieldLabel>{"What you'd like"}</FieldLabel>
      <ChipChoice options={['Make it for me', 'Write me a plan']} value={what} onChange={setWhat} />

      <FieldLabel>Who is it for?</FieldLabel>
      <SelectField value={model.name} detail={model.detail} person={model.name} onPress={() => setSheet('who')} />
      <Txt variant="caption" color="inkMuted">
        From your fit models.
      </Txt>

      <Input label="Your idea" value={idea} onChangeText={setIdea} multiline />

      <FieldLabel>Look board</FieldLabel>
      {attached ? (
        <Panel style={styles.board}>
          <View style={styles.flex}>
            <Txt variant="bodyStrong">{attached.title}</Txt>
            <Txt variant="caption" color="inkMuted">
              {attached.detail}
            </Txt>
          </View>
          <TextLink label="View" underline={false} href="/projects/look-board" />
          <TextLink label="Remove" underline={false} tone="inkMuted" onPress={() => setBoard(null)} />
        </Panel>
      ) : (
        <DashedButton label="+ Attach a look board" onPress={() => setSheet('board')} />
      )}
      <Txt variant="caption" color="inkMuted">
        {attached
          ? `Shared with ${first} only. Your fit model's measurements are shared in the next step.`
          : 'Optional. Share pictures and notes for each piece.'}
      </Txt>

      <FieldLabel>More photos or drawings</FieldLabel>
      <View style={styles.photos}>
        {forSam ? null : <Thumb label={`Needed: ${model.name}'s drawing`} size={96} dashed />}
        <Thumb label="Inspiration photo" size={96} dashed />
        {extra.map((uri, i) => (
          <Image key={uri} source={{ uri }} style={styles.add} accessibilityLabel={`Photo ${i + 1} you added`} />
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add a photo or drawing"
          onPress={picker.open}
          style={[styles.add, { backgroundColor: c.subtle }]}>
          <Txt color="inkMuted">+ Add</Txt>
        </Pressable>
      </View>
      {picker.ui}
      <TextLink label="✎ Mark up a photo" underline={false} href="/projects/markup" />

      <Input label="Deadline · needed by" value={deadline} onChangeText={setDeadline} />
      <Input label="Budget" value={budget} onChangeText={setBudget} inputProps={{ keyboardType: 'numbers-and-punctuation' }} />

      {/* Sam's request goes straight out (C1s); Rosa's asks for measurements first (C2). */}
      <Button
        label={forSam ? 'Send request' : 'Next: measurements'}
        block
        disabled={!idea.trim()}
        onPress={() =>
          forSam
            ? router.replace({ pathname: '/projects/request-sent', params: { maker } })
            : router.push({ pathname: '/projects/measurements', params: { maker, who } })
        }
      />

      <Sheet visible={sheet === 'who'} onClose={() => setSheet(null)} title="Who is it for?">
        {fitModels.map((f) => (
          <Pressable
            key={f.id}
            accessibilityRole="radio"
            aria-checked={f.id === who}
            onPress={() => {
              setWho(f.id);
              setSheet(null);
            }}
            style={styles.whoRow}>
            <Avatar name={f.name} size={36} />
            <View style={styles.flex}>
              <Txt variant="bodyStrong">{f.name}</Txt>
              <Txt variant="caption" color="inkMuted">
                {f.detail}
              </Txt>
            </View>
            {f.id === who ? <Txt color="accentPressed">✓</Txt> : null}
          </Pressable>
        ))}
        <TextLink
          label="+ Add a fit model"
          underline={false}
          onPress={() => {
            setSheet(null);
            router.push('/fit-models/add');
          }}
        />
      </Sheet>

      <Sheet
        visible={sheet === 'board'}
        onClose={() => setSheet(null)}
        title="Your look boards"
        note={`Share one with ${first} so they see exactly what you mean. Only ${first} can see it.`}>
        {lookBoards.map((b) => (
          <ChoiceCard
            key={b.id}
            title={b.title}
            body={b.detail}
            trailing={<Tag kind="forSale" label="Attach" />}
            onPress={() => {
              setBoard(b.id);
              setSheet(null);
            }}
          />
        ))}
        <TextLink
          label="+ Start a new look board"
          underline={false}
          onPress={() => {
            setSheet(null);
            router.push('/projects/look-board');
          }}
        />
      </Sheet>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  board: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  add: { width: 96, height: 96, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
  whoRow: { flexDirection: 'row', alignItems: 'center', gap: space[12], minHeight: 52 },
});
