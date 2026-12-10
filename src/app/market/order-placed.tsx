import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { FieldLabel, ListRow, Panel, Receipt, StitchedCard, TextLink } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Texture } from '@/components/ds/art';
import { Button } from '@/components/ds/controls';
import { Txt } from '@/components/ds/theme';
import { boughtNote, deals, type Deal } from '@/data/conversations';
import { listingById, money, people } from '@/data/hallola';
import { assetUri } from '@/lib/asset-uri';
import { addBought, useBought } from '@/lib/bought';
import { updateProject, useMyProjects, type MyProject, type ProjectPiece } from '@/lib/my-projects';

/**
 * B2 · Order placed: a stitched card on satin (a celebration) with when it ships, when it
 * arrives, and when the seller gets paid. Something bought from a maker's checkout link can then
 * go on your Collection's Bought shelf or into a project. Then Message and Back to the Market.
 */
export default function OrderPlacedScreen() {
  const { id = 'velvet', deal: dealId } = useLocalSearchParams<{ id?: string; deal?: string }>();
  const deal = dealId ? deals[dealId] : undefined;
  const l = listingById(id);
  const seller = deal?.seller ?? l.seller;
  const first = people[seller].name.split(' ')[0];
  return (
    <AppScreen title="Order" tab="discover" background={<Texture name="satin" flat style={StyleSheet.absoluteFill} />}>
      <StitchedCard>
        <Txt variant="heading" accessibilityRole="header">
          Order placed
        </Txt>
        <Txt color="inkMuted">{deal ? `${first} ships the ${deal.title.toLowerCase()} tomorrow. We'll tell you when they're on their way.` : `${first} ships within 2 days. We'll tell you when it's on its way.`}</Txt>
        <Receipt
          boxed={false}
          rows={[
            { label: 'Paid', value: '✓' },
            { label: `${first} ships it`, value: deal?.shipsDay ?? 'Wed' },
            { label: 'Arrives', value: 'Fri–Sat' },
            { label: `${first} gets paid`, value: 'When you confirm it arrived' },
          ]}
        />
      </StitchedCard>
      {deal ? <KeepIt deal={deal} first={first} /> : null}
      <Button label={`Message ${first}`} variant="secondary" block onPress={() => router.push({ pathname: '/inbox/[id]', params: { id: `new-${seller}` } })} />
      <Button label="Back to the Market" variant="link" onPress={() => router.navigate('/market')} style={styles.center} />
    </AppScreen>
  );
}

/** How a piece is coming together, as the piece list says it. */
const HOW_SHORT: Record<string, string> = { Commission: 'Commissioning', Me: 'Making', Buy: 'Buying', Swap: 'Swapping', Collaborate: 'Together', 'Not decided': 'Not decided' };

/**
 * Add what you bought to your Collection (the Bought shelf) or to a project. For a project you pick
 * the piece it is (the pointy ears it fills in), or add it as a new piece.
 */
function KeepIt({ deal, first }: { deal: Deal; first: string }) {
  const bought = useBought().includes(deal.id);
  const { projects } = useMyProjects();
  const [choosing, setChoosing] = useState(false);
  // The project you tapped: the sheet then asks which of its pieces this is.
  const [project, setProject] = useState<MyProject | null>(null);
  const [addedTo, setAddedTo] = useState<{ project: MyProject; piece: string; pieces: string[] } | null>(null);

  const photo = assetUri(deal.image);
  const note = boughtNote(deal, first, money);
  // Your own description stays first; an earlier "Bought from" line (added before) is replaced, not repeated.
  const withNote = (mine?: string) => {
    const kept = (mine ?? '').split('\n').filter((line) => !line.startsWith('Bought from ') && line !== deal.about).join('\n').trim();
    return kept ? `${kept}\n${note}` : note;
  };
  const close = () => {
    setChoosing(false);
    setProject(null);
  };
  // Fills in a piece you already have (it's now bought, with the photo and a note), or adds a new one.
  const addTo = async (p: MyProject, pieceIndex: number | null) => {
    close();
    const pieces: ProjectPiece[] =
      pieceIndex === null
        ? [...p.pieces, { name: deal.title, how: 'Buy', note, photos: photo ? [photo] : undefined }]
        : p.pieces.map((x, i) =>
            i === pieceIndex
              ? { ...x, how: 'Buy', note: withNote(x.note), photos: photo ? [...(x.photos ?? []).filter((u) => u !== photo), photo] : x.photos }
              : x,
          );
    await updateProject(p.id, { pieces });
    setAddedTo({ project: p, piece: pieceIndex === null ? deal.title : p.pieces[pieceIndex].name, pieces: pieces.map((x) => x.name) });
  };
  const newProject = () => {
    close();
    router.push({ pathname: '/create/start-project', params: { bought: deal.id } });
  };

  return (
    <Panel>
      <Txt variant="bodyStrong">{`Keep track of the ${deal.title.toLowerCase()}`}</Txt>
      {bought ? (
        <TextLink label="✓ In your Collection, on Bought" underline={false} onPress={() => router.push('/profile')} />
      ) : (
        <Button label="Add to your Collection" variant="secondary" small block onPress={() => addBought(deal.id)} />
      )}
      {addedTo ? (
        <TextLink
          label={`✓ Added to ${addedTo.project.name}, as ${addedTo.piece.toLowerCase()} · Open it`}
          underline={false}
          onPress={() =>
            router.push({
              pathname: '/projects/look-board',
              params: { fresh: '1', project: addedTo.project.id, name: addedTo.project.name, model: addedTo.project.who ?? '', pieces: addedTo.pieces.join('|') },
            })
          }
        />
      ) : (
        <Button label="Add to a project" variant="secondary" small block onPress={() => (projects.length ? setChoosing(true) : newProject())} />
      )}
      <Sheet
        visible={choosing}
        onClose={close}
        title={project ? `Which piece of ${project.name} is it?` : `Add the ${deal.title.toLowerCase()} to a project`}
        note={project ? "It's marked as bought, with the photo, a description and what you paid." : undefined}
        center>
        {project ? (
          <>
            <FieldLabel>Pieces</FieldLabel>
            {project.pieces.map((x, i) => (
              <ListRow key={`${x.name}${i}`} label={x.name} value={HOW_SHORT[x.how] ?? x.how} onPress={() => addTo(project, i)} />
            ))}
            <ListRow label={`+ Add as a new piece: ${deal.title}`} onPress={() => addTo(project, null)} />
            <TextLink center label="Back" onPress={() => setProject(null)} />
          </>
        ) : (
          <>
            <FieldLabel>Your projects</FieldLabel>
            {projects.map((p) => (
              <ListRow key={p.id} label={p.name} value={`${p.pieces.length} ${p.pieces.length === 1 ? 'piece' : 'pieces'}`} onPress={() => (p.pieces.length ? setProject(p) : addTo(p, null))} />
            ))}
            <ListRow label="+ New project" onPress={newProject} />
            <TextLink center label="Cancel" onPress={close} />
          </>
        )}
      </Sheet>
    </Panel>
  );
}

const styles = StyleSheet.create({
  center: { alignSelf: 'center' },
});
