import { KkButton } from '@furria/ui/KkButton';
import { KkFormSection } from '@furria/ui/KkFormSection';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { BatchStage } from '../batch-stages';
import { useClothingHubContext } from '../clothing-hub-context';
import {
  ARRIVED_LABEL,
  BATCH_ACTIONS_TITLE,
  CANCEL_BATCH_LABEL,
  EDIT_BATCH_LABEL,
  ORDERED_LABEL,
  SUPPLIER_LIST_LABEL,
} from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { BatchPane } from '../hooks/use-batch-pane';
import { PLOT_FILES_BATCH } from '../plot-copy';
import type { ClothingBatch } from '../schemas';
import { ClothingPlotFilesButton } from './ClothingPlotFilesButton';

interface ClothingBatchActionsProps {
  pane: BatchPane;
  batch: ClothingBatch;
  stage: BatchStage;
}

export const ClothingBatchActions: FC<ClothingBatchActionsProps> = ({ pane, batch, stage }) => {
  const hub = useClothingHubContext();
  const isOpen = stage === 'collecting' || stage === 'closed';

  if (stage === 'cancelled') {
    return null;
  }

  const id = batch.clothingBatchId;
  const plotBundle = { kind: 'batch', clothingBatchId: id } as const;
  const busy = pane.stepping !== null;
  const ordering = pane.stepping === 'ordered';
  const cancelling = pane.stepping === 'cancel';
  const openEdit = (): void => {
    hub.openBatchPane('editBatch', id);
  };
  const openSupplierList = (): void => {
    hub.openBatchPane('supplierList', id);
  };
  const openArrival = (): void => {
    hub.openBatchPane('arrival', id);
  };
  const askOrdered = (): void => {
    pane.ask('ordered');
  };
  const askCancel = (): void => {
    pane.ask('cancel');
  };
  const ordered = isOpen ? (
    <KkButton variant="contained" loading={ordering} disabled={busy} onClick={askOrdered}>
      {ORDERED_LABEL}
    </KkButton>
  ) : null;
  const arrived =
    stage === 'ordered' ? (
      <KkButton variant="contained" onClick={openArrival}>
        {ARRIVED_LABEL}
      </KkButton>
    ) : null;
  const edit = isOpen ? (
    <KkButton variant="outlined" onClick={openEdit}>
      {EDIT_BATCH_LABEL}
    </KkButton>
  ) : null;
  const cancel = isOpen ? (
    <KkButton variant="text" tone="danger" loading={cancelling} disabled={busy} onClick={askCancel}>
      {CANCEL_BATCH_LABEL}
    </KkButton>
  ) : null;

  const plotFiles =
    batch.openDesignedLineCount > 0 ? (
      <ClothingPlotFilesButton bundle={plotBundle} label={PLOT_FILES_BATCH} />
    ) : null;

  return (
    <KkFormSection title={BATCH_ACTIONS_TITLE} landing={CLOTHING_HUB_SPOTS.batchActions}>
      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        {ordered}
        {arrived}
        <KkButton variant="outlined" onClick={openSupplierList}>
          {SUPPLIER_LIST_LABEL}
        </KkButton>
        {plotFiles}
        {edit}
        {cancel}
      </Stack>
    </KkFormSection>
  );
};
