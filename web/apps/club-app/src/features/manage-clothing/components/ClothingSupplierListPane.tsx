import { KkButton } from '@furria/ui/KkButton';
import { KkIcon } from '@furria/ui/KkIcon';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { COPY_LABEL, PRINT_LABEL, SHARE_LABEL, SUPPLIER_PANE_TITLE } from '../clothing-hub-copy';
import { useSupplierListPane } from '../hooks/use-supplier-list-pane';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';
import { ClothingSupplierSheet } from './ClothingSupplierSheet';

interface ClothingSupplierListPaneProps {
  clothingBatchId: number;
}

export const ClothingSupplierListPane: FC<ClothingSupplierListPaneProps> = ({
  clothingBatchId,
}) => {
  const pane = useSupplierListPane(clothingBatchId);
  const { list } = pane;

  if (list === undefined) {
    return (
      <ClothingPaneFrame icon="factSheet" title={SUPPLIER_PANE_TITLE}>
        <ClothingPaneLoad error={pane.error} retrying={pane.retrying} onRetry={pane.retry} />
      </ClothingPaneFrame>
    );
  }

  const share = pane.canShare ? (
    <KkButton
      variant="contained"
      startIcon={<KkIcon name="share" size="small" />}
      onClick={pane.share}
    >
      {SHARE_LABEL}
    </KkButton>
  ) : null;
  const copyVariant = pane.canShare ? 'outlined' : 'contained';

  return (
    <ClothingPaneFrame icon="factSheet" title={SUPPLIER_PANE_TITLE} context={list.title}>
      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
        {share}
        <KkButton
          variant={copyVariant}
          startIcon={<KkIcon name="copy" size="small" />}
          onClick={pane.copy}
        >
          {COPY_LABEL}
        </KkButton>
        <KkButton variant="outlined" onClick={pane.print}>
          {PRINT_LABEL}
        </KkButton>
      </Stack>
      <ClothingSupplierSheet list={list} groups={pane.groups} />
    </ClothingPaneFrame>
  );
};
