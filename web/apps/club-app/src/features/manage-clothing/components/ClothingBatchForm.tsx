import { KkAlert } from '@furria/ui/KkAlert';
import { KkButton } from '@furria/ui/KkButton';
import type { FC } from 'react';
import { OPEN_BATCH_LABEL, SAVE_LABEL } from '../clothing-hub-copy';
import type { BatchFormSeed } from '../hooks/use-batch-form';
import { useBatchForm } from '../hooks/use-batch-form';
import { ClothingBatchArticlePicker } from './ClothingBatchArticlePicker';
import { ClothingBatchBasics } from './ClothingBatchBasics';
import { ClothingBatchStockSection } from './ClothingBatchStockSection';

interface ClothingBatchFormProps {
  seed: BatchFormSeed;
}

export const ClothingBatchForm: FC<ClothingBatchFormProps> = ({ seed }) => {
  const form = useBatchForm(seed);
  const submitLabel = form.isNew ? OPEN_BATCH_LABEL : SAVE_LABEL;
  const stockPending = form.stockLoading || form.stockFailed;
  const rejection =
    form.rejection === null ? null : <KkAlert severity="error">{form.rejection}</KkAlert>;

  return (
    <>
      <ClothingBatchBasics form={form} />
      <ClothingBatchArticlePicker form={form} />
      <ClothingBatchStockSection form={form} />
      {rejection}
      <KkButton
        variant="contained"
        size="large"
        loading={form.submitting}
        disabled={stockPending}
        onClick={form.submit}
      >
        {submitLabel}
      </KkButton>
    </>
  );
};
