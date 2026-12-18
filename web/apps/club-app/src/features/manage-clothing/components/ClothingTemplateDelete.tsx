import { KkButton } from '@furria/ui/KkButton';
import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import { useState } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { usePrintTemplateRemoval } from '../print-api';
import { TEMPLATE_DELETE, TEMPLATE_DELETE_CONFIRM } from '../print-copy';

const NO_FACTS: readonly [] = [];

interface ClothingTemplateDeleteProps {
  printTemplateId: number;
}

export const ClothingTemplateDelete: FC<ClothingTemplateDeleteProps> = ({ printTemplateId }) => {
  const hub = useClothingHubContext();
  const removal = usePrintTemplateRemoval();
  const [asking, setAsking] = useState(false);
  const ask = (): void => {
    setAsking(true);
  };
  const close = (): void => {
    setAsking(false);
  };
  const commit = (): void => {
    setAsking(false);
    void removal.mutateAsync(printTemplateId).then(hub.closePane, () => undefined);
  };

  return (
    <>
      <KkButton
        variant="outlined"
        tone="danger"
        loading={removal.isPending}
        onClick={ask}
        sx={{ alignSelf: 'flex-start' }}
      >
        {TEMPLATE_DELETE}
      </KkButton>
      <KkConfirmDialog
        open={asking}
        onClose={close}
        onConfirm={commit}
        tone="danger"
        eyebrow={TEMPLATE_DELETE_CONFIRM.eyebrow}
        question={TEMPLATE_DELETE_CONFIRM.question}
        explanation={TEMPLATE_DELETE_CONFIRM.explanation}
        facts={NO_FACTS}
        confirmLabel={TEMPLATE_DELETE_CONFIRM.confirmLabel}
        cancelLabel={TEMPLATE_DELETE_CONFIRM.cancelLabel}
        closeLabel={TEMPLATE_DELETE_CONFIRM.closeLabel}
      />
    </>
  );
};
