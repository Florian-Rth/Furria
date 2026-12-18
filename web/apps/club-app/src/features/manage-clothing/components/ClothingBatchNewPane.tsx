import { KkButton } from '@furria/ui/KkButton';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { useClothingBatchesQuery } from '../api';
import { EMPTY_BATCH_SEED } from '../batch-rules';
import { useClothingHubContext } from '../clothing-hub-context';
import { BATCH_ALREADY_OPEN, NEW_BATCH_TITLE, TO_OPEN_BATCH_LABEL } from '../clothing-hub-copy';
import type { BatchFormSeed } from '../hooks/use-batch-form';
import { ClothingBatchForm } from './ClothingBatchForm';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';

const NEW_SEED: BatchFormSeed = { ...EMPTY_BATCH_SEED, clothingBatchId: null };

export const ClothingBatchNewPane: FC = () => {
  const hub = useClothingHubContext();
  const query = useClothingBatchesQuery(hub.allowed);
  const retry = (): void => {
    void query.refetch();
  };

  if (query.data === undefined) {
    return (
      <ClothingPaneFrame icon="add" title={NEW_BATCH_TITLE}>
        <ClothingPaneLoad error={query.error} retrying={query.isFetching} onRetry={retry} />
      </ClothingPaneFrame>
    );
  }

  const { open } = query.data;

  if (open !== null) {
    const toOpen = (): void => {
      hub.openBatchPane('batch', open.clothingBatchId);
    };

    return (
      <ClothingPaneFrame icon="add" title={NEW_BATCH_TITLE}>
        <KkText variant="body2" tone="secondary">
          {BATCH_ALREADY_OPEN}
        </KkText>
        <KkButton variant="outlined" onClick={toOpen}>
          {TO_OPEN_BATCH_LABEL}
        </KkButton>
      </ClothingPaneFrame>
    );
  }

  return (
    <ClothingPaneFrame icon="add" title={NEW_BATCH_TITLE}>
      <ClothingBatchForm seed={NEW_SEED} />
    </ClothingPaneFrame>
  );
};
