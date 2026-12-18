import { useState } from 'react';
import { useNow } from '@/lib/use-now';
import { useClothingBatchQuery, useClothingBatchStep } from '../api';
import type { BatchStage } from '../batch-stages';
import { batchStageOf } from '../batch-stages';
import type { ClothingBatchStep } from '../requests';
import type { ClothingBatch, ClothingBatchVariant } from '../schemas';

const NOW_TICK_MS = 30_000;

export interface BatchArticleGroup {
  clothingArticleId: number;
  name: string;
  variants: readonly ClothingBatchVariant[];
}

export interface BatchPane {
  batch: ClothingBatch | undefined;
  error: Error | null;
  retrying: boolean;
  retry: () => void;
  stage: BatchStage | null;
  stockTotal: number;
  groups: readonly BatchArticleGroup[];
  asking: ClothingBatchStep | null;
  ask: (step: ClothingBatchStep) => void;
  closeAsk: () => void;
  confirm: () => void;
  stepping: ClothingBatchStep | null;
}

const groupsOf = (batch: ClothingBatch | undefined): BatchArticleGroup[] =>
  (batch?.articles ?? []).map((article) => ({
    clothingArticleId: article.clothingArticleId,
    name: article.name,
    variants:
      batch?.variants.filter(
        (variant) =>
          variant.clothingArticleId === article.clothingArticleId &&
          (variant.total > 0 || variant.receivedQuantity > 0),
      ) ?? [],
  }));

export const useBatchPane = (clothingBatchId: number): BatchPane => {
  const now = useNow(NOW_TICK_MS);
  const query = useClothingBatchQuery(clothingBatchId);
  const step = useClothingBatchStep();
  const [asking, setAsking] = useState<ClothingBatchStep | null>(null);
  const batch = query.data;

  return {
    batch,
    error: query.error,
    retrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
    stage: batch === undefined ? null : batchStageOf(batch, now),
    groups: groupsOf(batch),
    stockTotal: (batch?.variants ?? []).reduce((sum, variant) => sum + variant.stockQuantity, 0),
    asking,
    ask: setAsking,
    closeAsk: () => {
      setAsking(null);
    },
    confirm: () => {
      if (asking === null) {
        return;
      }
      setAsking(null);
      step.mutate({ clothingBatchId, step: asking });
    },
    stepping: step.isPending ? (step.variables?.step ?? null) : null,
  };
};
