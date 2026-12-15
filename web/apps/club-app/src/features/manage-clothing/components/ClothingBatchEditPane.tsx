import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { useClothingBatchQuery } from '../api';
import { batchSeedOf } from '../batch-rules';
import { BATCH_NOT_OPEN, EDIT_BATCH_TITLE } from '../clothing-hub-copy';
import { ClothingBatchForm } from './ClothingBatchForm';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';

interface ClothingBatchEditPaneProps {
  clothingBatchId: number;
}

export const ClothingBatchEditPane: FC<ClothingBatchEditPaneProps> = ({ clothingBatchId }) => {
  const query = useClothingBatchQuery(clothingBatchId);
  const batch = query.data;
  const retry = (): void => {
    void query.refetch();
  };

  if (batch === undefined) {
    return (
      <ClothingPaneFrame icon="edit" title={EDIT_BATCH_TITLE}>
        <ClothingPaneLoad error={query.error} retrying={query.isFetching} onRetry={retry} />
      </ClothingPaneFrame>
    );
  }

  if (batch.state !== 'open') {
    return (
      <ClothingPaneFrame icon="edit" title={EDIT_BATCH_TITLE} context={batch.title}>
        <KkText variant="body2" tone="secondary">
          {BATCH_NOT_OPEN}
        </KkText>
      </ClothingPaneFrame>
    );
  }

  const seed = { ...batchSeedOf(batch), clothingBatchId };

  return (
    <ClothingPaneFrame icon="edit" title={EDIT_BATCH_TITLE} context={batch.title}>
      <ClothingBatchForm key={batch.clothingBatchId} seed={seed} />
    </ClothingPaneFrame>
  );
};
