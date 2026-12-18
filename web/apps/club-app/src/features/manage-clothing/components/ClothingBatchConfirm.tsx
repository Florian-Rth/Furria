import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import type { FC } from 'react';
import type { BatchStage } from '../batch-stages';
import { CANCEL_BATCH_CONFIRM, ORDERED_CONFIRMS } from '../clothing-hub-copy';
import type { BatchPane } from '../hooks/use-batch-pane';

const NO_FACTS: readonly [] = [];

interface ClothingBatchConfirmProps {
  pane: BatchPane;
  stage: BatchStage;
}

export const ClothingBatchConfirm: FC<ClothingBatchConfirmProps> = ({ pane, stage }) => {
  const copy =
    pane.asking === 'cancel'
      ? CANCEL_BATCH_CONFIRM
      : ORDERED_CONFIRMS[stage === 'collecting' ? 'collecting' : 'closed'];
  const tone = pane.asking === 'cancel' ? 'danger' : 'neutral';
  const open = pane.asking !== null;

  return (
    <KkConfirmDialog
      open={open}
      onClose={pane.closeAsk}
      onConfirm={pane.confirm}
      tone={tone}
      eyebrow={copy.eyebrow}
      question={copy.question}
      explanation={copy.explanation}
      facts={NO_FACTS}
      confirmLabel={copy.confirmLabel}
      cancelLabel={copy.cancelLabel}
      closeLabel={copy.closeLabel}
    />
  );
};
