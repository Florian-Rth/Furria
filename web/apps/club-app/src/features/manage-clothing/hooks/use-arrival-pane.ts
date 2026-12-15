import type { KkConfirmFact } from '@furria/ui/KkConfirmDialog';
import { useState } from 'react';
import { toWriteFailure } from '@/features/write/write-failure';
import { useClothingBatchArrival, useClothingBatchQuery } from '../api';
import type { ArrivalOutcome } from '../batch-rules';
import { arrivalOutcomeOf, arrivalTotalsOf } from '../batch-rules';
import { useClothingHubContext } from '../clothing-hub-context';
import { ARRIVAL_FACT_LABELS, piecesOf } from '../clothing-hub-copy';
import type { ClothingBatch, ClothingBatchVariant } from '../schemas';

export interface ArrivalRow {
  variant: ClothingBatchVariant;
  received: number;
  outcome: ArrivalOutcome;
}

export interface ArrivalGroup {
  clothingArticleId: number;
  name: string;
  rows: readonly ArrivalRow[];
}

export interface ArrivalPane {
  batch: ClothingBatch | undefined;
  error: Error | null;
  retrying: boolean;
  retry: () => void;
  groups: readonly ArrivalGroup[];
  setReceived: (clothingVariantId: number, quantity: number) => void;
  rejection: string | null;
  canSubmit: boolean;
  submitting: boolean;
  asking: boolean;
  facts: readonly KkConfirmFact[];
  ask: () => void;
  closeAsk: () => void;
  confirm: () => void;
}

const factsOf = (totals: ArrivalOutcome): KkConfirmFact[] => [
  { label: ARRIVAL_FACT_LABELS.served, value: piecesOf(totals.served) },
  { label: ARRIVAL_FACT_LABELS.unserved, value: piecesOf(totals.unserved) },
  { label: ARRIVAL_FACT_LABELS.toShelf, value: piecesOf(totals.toShelf) },
];

export const useArrivalPane = (clothingBatchId: number): ArrivalPane => {
  const hub = useClothingHubContext();
  const query = useClothingBatchQuery(clothingBatchId);
  const arrival = useClothingBatchArrival();
  const [received, setReceived] = useState<ReadonlyMap<number, number>>(new Map());
  const [asking, setAsking] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);
  const batch = query.data;
  const rowOf = (variant: ClothingBatchVariant): ArrivalRow => {
    const count = received.get(variant.clothingVariantId) ?? variant.total;

    return { variant, received: count, outcome: arrivalOutcomeOf(count, variant.openLineCount) };
  };
  const rows = (batch?.variants ?? []).filter((variant) => variant.total > 0).map(rowOf);
  const groups = (batch?.articles ?? [])
    .map((article) => ({
      clothingArticleId: article.clothingArticleId,
      name: article.name,
      rows: rows.filter((row) => row.variant.clothingArticleId === article.clothingArticleId),
    }))
    .filter((group) => group.rows.length > 0);

  return {
    batch,
    error: query.error,
    retrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
    groups,
    setReceived: (clothingVariantId, quantity) => {
      setReceived((current) => new Map(current).set(clothingVariantId, quantity));
    },
    rejection,
    canSubmit: batch?.state === 'ordered' && !arrival.isPending,
    submitting: arrival.isPending,
    asking,
    facts: factsOf(arrivalTotalsOf(rows.map((row) => row.outcome))),
    ask: () => {
      setAsking(true);
    },
    closeAsk: () => {
      setAsking(false);
    },
    confirm: () => {
      setAsking(false);
      setRejection(null);
      arrival.mutate(
        {
          clothingBatchId,
          received: rows.map((row) => ({
            clothingVariantId: row.variant.clothingVariantId,
            quantity: row.received,
          })),
        },
        {
          onSuccess: () => {
            hub.openBatchPane('batch', clothingBatchId);
          },
          onError: (error) => {
            setRejection(toWriteFailure(error, []).footer);
          },
        },
      );
    },
  };
};
