import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import { useNow } from '@/lib/use-now';
import { batchStageOf } from '../batch-stages';
import { useClothingHubContext } from '../clothing-hub-context';
import { BATCH_STAGE_WORDS, batchMetaOf } from '../clothing-hub-copy';
import type { ClothingBatchSummary } from '../schemas';

const NOW_TICK_MS = 30_000;

interface ClothingBatchRowProps {
  batch: ClothingBatchSummary;
}

export const ClothingBatchRow: FC<ClothingBatchRowProps> = ({ batch }) => {
  const hub = useClothingHubContext();
  const now = useNow(NOW_TICK_MS);
  const stage = batchStageOf(batch, now);
  const selected =
    hub.pane !== null &&
    'clothingBatchId' in hub.pane &&
    hub.pane.clothingBatchId === batch.clothingBatchId;
  const open = (): void => {
    hub.openBatchPane('batch', batch.clothingBatchId);
  };

  return (
    <KkFactRow
      title={batch.title}
      span={BATCH_STAGE_WORDS[stage]}
      meta={batchMetaOf(batch)}
      tone={stage === 'closed' ? 'gold' : undefined}
      dimmed={stage === 'cancelled'}
      highlight={selected}
      onSelect={open}
    />
  );
};
