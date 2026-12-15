import { KkButton } from '@furria/ui/KkButton';
import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import { useState } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { usePlotFoilRemoval } from '../print-api';
import { FOIL_DELETE, FOIL_DELETE_CONFIRM, FOIL_RETIRE } from '../print-copy';
import type { ManagedPlotFoil } from '../print-schemas';

const NO_FACTS: readonly [] = [];

interface ClothingFoilRemoveProps {
  foil: ManagedPlotFoil;
}

export const ClothingFoilRemove: FC<ClothingFoilRemoveProps> = ({ foil }) => {
  const hub = useClothingHubContext();
  const removal = usePlotFoilRemoval();
  const [asking, setAsking] = useState(false);
  const label = foil.isUsedByTemplates ? FOIL_RETIRE : FOIL_DELETE;
  const remove = (): void => {
    void removal.mutateAsync(foil.plotFoilId).then(hub.closePane, () => undefined);
  };
  const press = (): void => {
    if (foil.isUsedByTemplates) {
      remove();
      return;
    }
    setAsking(true);
  };
  const close = (): void => {
    setAsking(false);
  };
  const commit = (): void => {
    setAsking(false);
    remove();
  };

  return (
    <>
      <KkButton
        variant="outlined"
        tone="danger"
        loading={removal.isPending}
        onClick={press}
        sx={{ alignSelf: 'flex-start' }}
      >
        {label}
      </KkButton>
      <KkConfirmDialog
        open={asking}
        onClose={close}
        onConfirm={commit}
        tone="danger"
        eyebrow={FOIL_DELETE_CONFIRM.eyebrow}
        question={FOIL_DELETE_CONFIRM.question}
        explanation={FOIL_DELETE_CONFIRM.explanation}
        facts={NO_FACTS}
        confirmLabel={FOIL_DELETE_CONFIRM.confirmLabel}
        cancelLabel={FOIL_DELETE_CONFIRM.cancelLabel}
        closeLabel={FOIL_DELETE_CONFIRM.closeLabel}
      />
    </>
  );
};
