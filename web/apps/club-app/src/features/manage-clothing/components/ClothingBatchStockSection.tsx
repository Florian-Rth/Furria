import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkSkeletonRow } from '@furria/ui/KkSkeletonRow';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { BATCH_STOCK_TITLE, NO_STOCK_PICK } from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { BatchForm } from '../hooks/use-batch-form';
import { STOCK_QUANTITY_MAX } from '../limits';
import { ClothingBatchStockRow } from './ClothingBatchStockRow';
import { ClothingLoadFailure } from './ClothingLoadFailure';

const SKELETON_ROWS = 3;
const ROW = { px: 1.5, py: 0.75 } as const;

interface ClothingBatchStockSectionProps {
  form: BatchForm;
}

export const ClothingBatchStockSection: FC<ClothingBatchStockSectionProps> = ({ form }) => {
  const sections = form.stockArticles.map((article) => {
    const rows = article.rows.map((row) => (
      <ClothingBatchStockRow
        key={row.clothingVariantId}
        clothingVariantId={row.clothingVariantId}
        colourName={row.colourName}
        colourHex={row.colourHex}
        size={row.size}
        quantity={row.quantity}
        max={STOCK_QUANTITY_MAX}
        onChange={form.setQuantity}
        sx={ROW}
      />
    ));

    return (
      <KkPanelSection key={article.clothingArticleId} title={article.name}>
        <KkPanel>{rows}</KkPanel>
      </KkPanelSection>
    );
  });
  const loading = form.stockLoading ? <KkSkeletonRow count={SKELETON_ROWS} shape="select" /> : null;
  const failed = form.stockFailed ? (
    <ClothingLoadFailure error={null} retrying={form.stockLoading} onRetry={form.retryStock} />
  ) : null;
  const nothingChosen = form.stockArticles.length === 0 && !form.stockLoading && !form.stockFailed;
  const empty = nothingChosen ? (
    <KkText variant="body2" tone="secondary">
      {NO_STOCK_PICK}
    </KkText>
  ) : null;

  return (
    <KkFormSection title={BATCH_STOCK_TITLE} landing={CLOTHING_HUB_SPOTS.batchStock}>
      {empty}
      {sections}
      {loading}
      {failed}
    </KkFormSection>
  );
};
