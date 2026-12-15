import { KkButton } from '@furria/ui/KkButton';
import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import { useState } from 'react';
import { useManagedLineCancel } from '../api';
import { CANCEL_CONFIRM, CANCEL_LINE_LABEL } from '../clothing-hub-copy';

const NO_FACTS: readonly [] = [];

interface ClothingLineCancelProps {
  clothingOrderLineId: number;
}

export const ClothingLineCancel: FC<ClothingLineCancelProps> = ({ clothingOrderLineId }) => {
  const cancel = useManagedLineCancel();
  const [asking, setAsking] = useState(false);
  const ask = (): void => {
    setAsking(true);
  };
  const close = (): void => {
    setAsking(false);
  };
  const commit = (): void => {
    setAsking(false);
    cancel.mutate(clothingOrderLineId);
  };

  return (
    <>
      <KkButton variant="text" size="small" tone="danger" loading={cancel.isPending} onClick={ask}>
        {CANCEL_LINE_LABEL}
      </KkButton>
      <KkConfirmDialog
        open={asking}
        onClose={close}
        onConfirm={commit}
        tone="danger"
        eyebrow={CANCEL_CONFIRM.eyebrow}
        question={CANCEL_CONFIRM.question}
        explanation={CANCEL_CONFIRM.explanation}
        facts={NO_FACTS}
        confirmLabel={CANCEL_CONFIRM.confirmLabel}
        cancelLabel={CANCEL_CONFIRM.cancelLabel}
        closeLabel={CANCEL_CONFIRM.closeLabel}
      />
    </>
  );
};
