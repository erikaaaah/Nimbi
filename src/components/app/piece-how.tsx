import { StyleSheet, View } from 'react-native';

import { ChoiceCard, TextLink } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { space } from '@/constants/tokens';
import type { ProjectPieceHow } from '@/lib/my-projects';

/** The ways to get a piece, as New project and the look board both ask it. */
export const PIECE_HOW: { how: Exclude<ProjectPieceHow, 'Not decided'>; title: string; body: string; detail: string }[] = [
  { how: 'Commission', title: 'Commission it', body: 'Find a maker to make it for you', detail: 'Commission from a maker' },
  { how: 'Me', title: 'Make it yourself', body: 'Tips, tutorials, or ask the community', detail: "I'll make it" },
  { how: 'Buy', title: 'Buy it', body: 'Search the Market', detail: 'Buy it on the Market' },
  { how: 'Swap', title: 'Swap for it', body: 'Pieces others are trading or giving away', detail: 'Swap for them' },
  { how: 'Collaborate', title: 'Collaborate on it', body: 'Make it together with a maker or a friend', detail: 'Make it together' },
];

/** "How will you get the wings?" for the piece you tapped; "it" while the name is empty. */
export const pieceQuestion = (name?: string) => {
  const n = name?.trim();
  return n ? `How will you get the ${n.charAt(0).toLowerCase()}${n.slice(1)}?` : 'How will you get it?';
};

/** P6b · How will you get it? One piece at a time; Decide later leaves it as it is. */
export function PieceHowSheet({ piece, onPick, onClose }: { piece: string | null; onPick: (how: ProjectPieceHow) => void; onClose: () => void }) {
  return (
    <Sheet visible={piece !== null} onClose={onClose} center title={pieceQuestion(piece ?? undefined)} note="You can change your mind any time.">
      <View style={styles.list}>
        {PIECE_HOW.map((h) => (
          <ChoiceCard
            key={h.how}
            title={h.title}
            body={h.body}
            onPress={() => {
              onPick(h.how);
              onClose();
            }}
          />
        ))}
      </View>
      <TextLink center label="Decide later" onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({ list: { gap: space[8] } });
