import { router } from 'expo-router';

import { ChoiceCard, TextLink } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Txt } from '@/components/ds/theme';
import { fitModelDetail, useMyFitModels } from '@/lib/my-fit-models';

/**
 * Who wears it: pick one of your fit models for a project. Choosing one closes the sheet and
 * hands it back, so you stay on the project. "+ Add a fit model" opens the form, and saving it
 * comes straight back here.
 */
export function FitModelPicker({ visible, onClose, onPick }: { visible: boolean; onClose: () => void; onPick: (id: string) => void }) {
  const { models } = useMyFitModels();
  return (
    <Sheet visible={visible} onClose={onClose} title="Who wears it">
      {models.length === 0 ? (
        <Txt variant="caption" color="inkMuted">
          No fit models yet. Add one, or leave it open for now.
        </Txt>
      ) : null}
      {models.map((f) => (
        <ChoiceCard
          key={f.id}
          title={f.name}
          body={fitModelDetail(f)}
          onPress={() => {
            onPick(f.id);
            onClose();
          }}
        />
      ))}
      <TextLink
        label="+ Add a fit model"
        underline={false}
        onPress={() => {
          onClose();
          router.push('/fit-models/add');
        }}
      />
    </Sheet>
  );
}
