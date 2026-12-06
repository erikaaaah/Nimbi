import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';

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
} from '@/components/app/blocks';
import { Calendar, formatDay, fromToday } from '@/components/app/calendar';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { Sheet } from '@/components/app/sheet';
import { Button, Input, Tag } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { fitModelById, fitModels, lookBoards, people, type PersonId } from '@/data/hallola';
import { SOCIAL_APPS } from '@/lib/my-profile';

const REPLIES: Partial<Record<PersonId, string>> = { rosa: 'Usually replies in about 3 hours', sam: 'Usually replies within a day' };

/**
 * C1 · Request a quote, with its states: who it's for (C1b), photos added (C1p, C1a), a look board
 * attached (LB1, C1l), and the version for Sam (C1s…).
 */
/** Reference images sit a little off-straight, like prints on a board. */
const TILT = ['-1.2deg', '0.9deg', '-0.5deg', '1.1deg', '-0.8deg', '0.6deg'];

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
  const [pinterest, setPinterest] = useState('');
  const isPinterest = (t: string) => /(pinterest\.[a-z.]+|pin\.it)\//i.test(t);
  const pinterestOk = !pinterest.trim() || isPinterest(pinterest);
  const [pinNote, setPinNote] = useState<string | undefined>();
  // Same idea as Find mine / Paste for socials: open Pinterest to copy the board link, then paste it here.
  const openPinterest = () => {
    Linking.openURL(SOCIAL_APPS.Pinterest.app).catch(() => Linking.openURL(SOCIAL_APPS.Pinterest.web).catch(() => {}));
  };
  const pastePinterest = async () => {
    const text = ((await Clipboard.getStringAsync().catch(() => '')) ?? '').trim();
    const link = text.match(/https?:\/\/\S+/)?.[0] ?? text;
    if (!isPinterest(link)) return setPinNote('Nothing to paste. In Pinterest, open your board, tap Share, then Copy link, and come back.');
    setPinterest(link);
    setPinNote(undefined);
  };
  // Reference tiles are measured from the row so three squares fit exactly.
  const [rowWidth, setRowWidth] = useState(0);
  const tile = rowWidth ? (rowWidth - space[12] * 2) / 3 - 0.01 : 96;
  const picker = usePhotoPicker({ title: 'Add reference images', multiple: true, onPicked: (more) => setExtra((e) => [...e, ...more]) });
  // Starts empty: tap the field to pick a day on the calendar.
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [budget, setBudget] = useState('$150–$250');
  const [sheet, setSheet] = useState<'who' | 'board' | 'date' | null>(null);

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

      {/* Reference images: whatever shows the look, laid out like a mood board. Nothing is required. */}
      <FieldLabel>Reference images (optional)</FieldLabel>
      <Txt variant="caption" color="inkMuted">
        {`Anything that shows the look: photos, sketches, screenshots, fabric. ${first} sees them together, like a mood board.`}
      </Txt>
      {extra.length ? (
        <View style={styles.collage} onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}>
          {extra.map((uri, i) => (
            <Image
              key={uri}
              source={{ uri }}
              style={[styles.ref, { width: tile, height: tile, borderColor: c.surface, shadowColor: c.ink, transform: [{ rotate: TILT[i % TILT.length] }] }]}
              accessibilityLabel={`Reference image ${i + 1}`}
            />
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel="Add more reference images" onPress={picker.open} style={[styles.addTile, { width: tile, height: tile, backgroundColor: c.subtle }]}>
            <View style={[styles.seam, { borderColor: c.selected }]} />
            <Txt variant="bodyStrong" color="inkMuted" style={styles.centred}>
              + Add
            </Txt>
          </Pressable>
        </View>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Add reference images" onPress={picker.open} style={[styles.addWide, { backgroundColor: c.subtle }]}>
          <View style={[styles.seam, { borderColor: c.selected }]} />
          <Txt variant="bodyStrong" color="inkMuted">
            + Add images
          </Txt>
          <Txt variant="caption" color="inkMuted">
            Photos, sketches or screenshots
          </Txt>
        </Pressable>
      )}
      <Input
        label="Pinterest board (optional)"
        placeholder="Paste a link to your board"
        value={pinterest}
        onChangeText={setPinterest}
        error={pinterestOk ? undefined : 'That doesn’t look like a Pinterest link. In Pinterest, open your board, tap Share, then Copy link.'}
        helper={`${first} can open it from your request.`}
        inputProps={{ autoCapitalize: 'none', autoCorrect: false, keyboardType: 'url' }}
      />
      <View style={styles.pinActions}>
        <TextLink label="Open Pinterest ↗" underline={false} onPress={openPinterest} />
        <TextLink label="Paste" underline={false} onPress={pastePinterest} />
      </View>
      {pinNote ? (
        <Txt variant="caption" color="inkMuted">
          {pinNote}
        </Txt>
      ) : null}
      {picker.ui}
      <TextLink label="✎ Mark up a photo" underline={false} href="/projects/markup" />

      <FieldLabel>Deadline · needed by</FieldLabel>
        <SelectField
          value={deadline ? formatDay(deadline) : undefined}
          detail={deadline ? fromToday(deadline) : undefined}
          placeholder="Pick a day"
          onPress={() => setSheet('date')}
        />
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

      <Sheet
        visible={sheet === 'date'}
        onClose={() => setSheet(null)}
        title="Needed by"
        note={`${first} will tell you if the date is too tight.`}
        footer={deadline ? <TextLink label="No deadline" underline={false} onPress={() => { setDeadline(null); setSheet(null); }} /> : undefined}>
        <Calendar
          value={deadline}
          onChange={(d) => {
            setDeadline(d);
            setSheet(null);
          }}
        />
      </Sheet>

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
            // A new board starts blank (fresh), with the fit model already chosen for this request.
            router.push({ pathname: '/projects/look-board', params: { fresh: '1', model: who } });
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
  // Reference images, a little off-straight like prints on a board.
  collage: { flexDirection: 'row', flexWrap: 'wrap', gap: space[12], paddingTop: space[4] },
  ref: { borderRadius: radius.medium, borderWidth: 3, shadowOpacity: 0.12, shadowRadius: 0, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  addTile: { borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
  // Centre the label on the tile itself, not on the font's line box (Android adds top padding to text).
  centred: { textAlign: 'center', includeFontPadding: false, textAlignVertical: 'center' },
  pinActions: { flexDirection: 'row', gap: space[24] },
  addWide: { height: 120, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center', gap: 2 },
  seam: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderRadius: radius.medium - 4, borderWidth: 1.5, borderStyle: 'dashed' },
  whoRow: { flexDirection: 'row', alignItems: 'center', gap: space[12], minHeight: 52 },
});
