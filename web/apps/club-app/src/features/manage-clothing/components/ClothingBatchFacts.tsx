import { KkFactStrip } from '@furria/ui/KkFactStrip';
import type { FC } from 'react';
import type { BatchStage } from '../batch-stages';
import {
  BATCH_FACTS_LABEL,
  DEADLINE_FACT_LABEL,
  DELIVERY_FACT_LABEL,
  deliveryFactOf,
  momentOf,
  PIECES_FACT_LABEL,
  piecesOf,
  STOCK_FACT_LABEL,
} from '../clothing-hub-copy';
import type { ClothingBatch } from '../schemas';

interface ClothingBatchFactsProps {
  batch: ClothingBatch;
  stage: BatchStage;
  stockTotal: number;
}

export const ClothingBatchFacts: FC<ClothingBatchFactsProps> = ({ batch, stage, stockTotal }) => {
  const deadlineState = stage === 'closed' ? 'overdue' : undefined;
  const deadline = momentOf(batch.orderDeadline);
  const delivery = deliveryFactOf(batch.expectedDeliveryText);
  const pieces = piecesOf(batch.lineCount);
  const stock = piecesOf(stockTotal);

  return (
    <KkFactStrip label={BATCH_FACTS_LABEL}>
      <KkFactStrip.Fact
        label={DEADLINE_FACT_LABEL}
        value={deadline}
        icon="clock"
        state={deadlineState}
      />
      <KkFactStrip.Fact label={DELIVERY_FACT_LABEL} value={delivery} icon="calendar" />
      <KkFactStrip.Fact label={PIECES_FACT_LABEL} value={pieces} icon="shoppingBag" />
      <KkFactStrip.Fact label={STOCK_FACT_LABEL} value={stock} icon="inbox" />
    </KkFactStrip>
  );
};
