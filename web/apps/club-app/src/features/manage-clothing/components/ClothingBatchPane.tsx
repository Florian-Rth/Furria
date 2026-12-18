import { KkNote } from '@furria/ui/KkNote';
import type { FC } from 'react';
import { BATCH_STAGE_STATES } from '../batch-stages';
import { BATCH_PANE_TITLE, BATCH_STAGE_WORDS, CANCELLED_BATCH_NOTE } from '../clothing-hub-copy';
import { useBatchPane } from '../hooks/use-batch-pane';
import { ClothingBatchActions } from './ClothingBatchActions';
import { ClothingBatchConfirm } from './ClothingBatchConfirm';
import { ClothingBatchFacts } from './ClothingBatchFacts';
import { ClothingBatchStages } from './ClothingBatchStages';
import { ClothingBatchVariants } from './ClothingBatchVariants';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';

interface ClothingBatchPaneProps {
  clothingBatchId: number;
}

export const ClothingBatchPane: FC<ClothingBatchPaneProps> = ({ clothingBatchId }) => {
  const pane = useBatchPane(clothingBatchId);
  const { batch, stage } = pane;

  if (batch === undefined || stage === null) {
    return (
      <ClothingPaneFrame icon="inbox" title={BATCH_PANE_TITLE}>
        <ClothingPaneLoad error={pane.error} retrying={pane.retrying} onRetry={pane.retry} />
      </ClothingPaneFrame>
    );
  }

  const cancelled =
    stage === 'cancelled' ? (
      <KkNote tone="hint" icon="info">
        {CANCELLED_BATCH_NOTE}
      </KkNote>
    ) : (
      <ClothingBatchStages stage={stage} />
    );

  return (
    <ClothingPaneFrame
      icon="inbox"
      title={batch.title}
      context={BATCH_PANE_TITLE}
      stateLabel={BATCH_STAGE_WORDS[stage]}
      state={BATCH_STAGE_STATES[stage]}
    >
      {cancelled}
      <ClothingBatchFacts batch={batch} stage={stage} stockTotal={pane.stockTotal} />
      <ClothingBatchActions pane={pane} batch={batch} stage={stage} />
      <ClothingBatchVariants groups={pane.groups} stage={stage} />
      <ClothingBatchConfirm pane={pane} stage={stage} />
    </ClothingPaneFrame>
  );
};
