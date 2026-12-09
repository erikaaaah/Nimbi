import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import {
  Byline,
  ChipChoice,
  ChoiceCard,
  DashedButton,
  FieldLabel,
  Panel,
  SelectField,
  TextLink,
  toggle,
} from '@/components/app/blocks';
import { Calendar, formatDay, fromToday } from '@/components/app/calendar';
import { FitModelAvatar, FitModelMenu, fitModelSummary } from '@/components/app/fit-model';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { Sheet } from '@/components/app/sheet';
import { SEAM_TINT, SeamPanel } from '@/components/app/stitch';
import { Texture } from '@/components/ds/art';
import { Button, Input, OptionCard, Tag } from '@/components/ds/controls';
import { SewingPin } from '@/components/ds/sewing-pin';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { lookBoards, people, type PersonId } from '@/data/hallola';
import { useMyFitModels } from '@/lib/my-fit-models';
import { SOCIAL_APPS } from '@/lib/my-profile';
import { markUp } from '@/lib/markup';

/** What the maker should know about who'll wear it (Figma C1). Pick any. */
const GOOD_TO_KNOW = ['Sensitive to scratchy fabrics', 'Material allergies', 'Wears glasses', 'Moves a lot', 'Wears it over warm layers'];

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

  // Starts blank: nothing chosen, nothing written (Figma C1).
  const [what, setWhat] = useState<string | null>(null);
  const forSam = maker === 'sam';
  const [who, setWho] = useState<string | null>(null);
  const [idea, setIdea] = useState('');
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
  const [budget, setBudget] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'board' | 'date' | null>(null);

  const { models } = useMyFitModels();
  const model = models.find((m) => m.id === who);
  const [whoOpen, setWhoOpen] = useState(false);
  const [known, setKnown] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const attached = lookBoards.find((b) => b.id === board);

  return (
    <AppScreen title="Request a quote" tab="projects" background={<Texture name="linenPale" flat tint={SEAM_TINT.top} style={StyleSheet.absoluteFill} />}>
      <Byline person={maker} prefix="To" detail={REPLIES[maker] ?? 'Usually replies within a day'} />

      <FieldLabel quiet>{"What you'd like"}</FieldLabel>
      {/* One choice in a question: option cards, the selected one marked with the sewn button. */}
      <View style={styles.options}>
        {[
          { title: 'Make it for me', body: `${first} makes the whole piece` },
          { title: 'Write me a plan', body: 'A sketch and materials list you make from' },
        ].map((o) => (
          <OptionCard key={o.title} title={o.title} description={o.body} selected={what === o.title} onPress={() => setWhat(o.title)} />
        ))}
      </View>

      <Input label="Your idea" value={idea} onChangeText={setIdea} multiline />

      {/* Reference images: whatever shows the look, laid out like a mood board. Nothing is required. */}
      <FieldLabel quiet>Reference images (optional)</FieldLabel>
      <Txt variant="caption" color="inkMuted">
        {`Anything that shows the look: photos, sketches, screenshots, fabric. ${first} sees them together, like a mood board.`}
      </Txt>
      {extra.length ? (
        <View style={styles.collage} onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}>
          {extra.map((uri, i) => (
            <View key={uri}>
              <Image
                source={{ uri }}
                style={[styles.ref, { width: tile, height: tile, borderColor: c.surface, shadowColor: c.ink, transform: [{ rotate: TILT[i % TILT.length] }] }]}
                accessibilityLabel={`Reference image ${i + 1}`}
              />
              {/* The first image is pinned to the board. */}
              {i === 0 ? <SewingPin size={60} angle={0} style={styles.pinSmall} /> : null}
            </View>
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel="Add more reference images" onPress={picker.open} style={[styles.addTile, { width: tile, height: tile, backgroundColor: c.subtle }]}>
            <Txt variant="bodyStrong" color="inkMuted" style={styles.centred}>
              + Add
            </Txt>
          </Pressable>
        </View>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Add reference images" onPress={picker.open} style={[styles.addWide, { backgroundColor: c.subtle }]}>
          {/* Before any images, the empty box carries the screen's one pin, level along its top edge. */}
          <SewingPin size={72} angle={0} style={styles.pin} />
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
      {extra.length ? (
        <TextLink
          label="✎ Mark up a photo"
          underline={false}
          onPress={() => {
            markUp('Request', extra);
            router.push('/projects/markup');
          }}
        />
      ) : null}

      <FieldLabel quiet>Look board</FieldLabel>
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
        <Button variant="secondary" label="+ Attach a look board" block onPress={() => setSheet('board')} />
      )}
      <Txt variant="caption" color="inkMuted">
        {attached
          ? `Shared with ${first} only. Your fit model's measurements are shared in the next step.`
          : 'Optional. Share pictures and notes for each piece.'}
      </Txt>

      {/* Two fabrics, as on Share work: what you want above, the practical details below the seam. */}
      <SeamPanel>
        <Txt variant="bodyStrong" accessibilityRole="header">
          When, budget and who it’s for
        </Txt>
      <FieldLabel quiet>Needed by</FieldLabel>
      <SelectField
        value={deadline ? formatDay(deadline) : undefined}
        detail={deadline ? fromToday(deadline) : undefined}
        placeholder="Choose a date"
        arrow={false}
        onPress={() => setSheet('date')}
      />
      <FieldLabel quiet>Budget</FieldLabel>
      <ChipChoice options={['Under $150', '$150–$250', '$250–$400', 'Not sure']} value={budget} onChange={setBudget} />

      <FieldLabel quiet>Who is it for?</FieldLabel>
      {whoOpen ? (
        models.length ? (
          <FitModelMenu
            models={models}
            value={model}
            onChange={(id) => {
              // The notes were about the last person, so someone new starts with none.
              if (id !== model?.id) {
                setKnown([]);
                setNote('');
              }
              setWho(id);
              setWhoOpen(false);
            }}
            onClose={() => setWhoOpen(false)}
            onAdd={() => {
              setWhoOpen(false);
              router.push('/fit-models/add');
            }}
          />
        ) : (
          <DashedButton label="+ Add a fit model" onPress={() => router.push('/fit-models/add')} />
        )
      ) : !model ? (
        <>
          <SelectField
            placeholder="Choose someone"
            onPress={() => (models.length ? setWhoOpen(true) : router.push('/fit-models/add'))}
          />
          <Txt variant="caption" color="inkMuted">
            {`Pick a fit model so ${first} has their measurements, or add someone new.`}
          </Txt>
        </>
      ) : (
        // Figma C1: who it's for, then what the maker should know about them.
        <Panel style={styles.whoCard}>
          <View style={styles.whoHead}>
            <FitModelAvatar model={model} size={80} />
            <View style={styles.flex}>
              <Txt variant="bodyStrong">{model.name}</Txt>
              <Txt color="inkMuted">{fitModelSummary(model)}</Txt>
              <TextLink
                label={`${model.kind === 'pet' ? 'Pet' : 'Family member'} · View fit model ›`}
                underline={false}
                onPress={() => router.push({ pathname: '/fit-models/add', params: { id: model.id } })}
              />
            </View>
            <TextLink label="Change" underline={false} onPress={() => setWhoOpen(true)} />
          </View>
          <View style={[styles.rule, { backgroundColor: c.border }]} />
          <Txt variant="headingSmall">{`Good to know about ${model.name} (optional)`}</Txt>
          <ChipChoice options={GOOD_TO_KNOW} value={known} onChange={(o) => setKnown(toggle(known, o))} multi />
          <Input label={`Anything else ${first} should know?`} value={note} onChangeText={setNote} multiline />
          <Txt variant="caption" color="inkMuted">
            {`Only ${first} sees this, and only for this request.`}
          </Txt>
        </Panel>
      )}

      {/* Sam's request goes straight out (C1s); Rosa's asks for measurements first (C2). */}
      <Button
        label={forSam ? 'Send request' : 'Next: measurements'}
        block
        disabled={!what || !idea.trim() || !model}
        onPress={() =>
          forSam
            ? router.replace({ pathname: '/projects/request-sent', params: { maker } })
            : router.push({ pathname: '/projects/measurements', params: { maker, who: who ?? '' } })
        }
      />

      </SeamPanel>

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
            router.push({ pathname: '/projects/look-board', params: { fresh: '1', model: who ?? '' } });
          }}
        />
      </Sheet>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  options: { gap: space[12] },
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
  pin: { position: 'absolute', top: -2, right: space[12] },
  pinSmall: { position: 'absolute', top: -6, right: -4 },
  addWide: { height: 160, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center', gap: 2 },
  whoCard: { gap: space[16] },
  whoHead: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  rule: { height: 1 },
});
