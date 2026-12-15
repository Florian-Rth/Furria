import { KkPanel } from '@furria/ui/KkPanel';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { NO_STOCK_VARIANTS, STOCK_PANE_TITLE } from '../clothing-hub-copy';
import { useStockPane } from '../hooks/use-stock-pane';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';
import { ClothingStockBookingForm } from './ClothingStockBookingForm';
import { ClothingStockRow } from './ClothingStockRow';

interface ClothingStockPaneProps {
  clothingArticleId: number;
}

export const ClothingStockPane: FC<ClothingStockPaneProps> = ({ clothingArticleId }) => {
  const pane = useStockPane(clothingArticleId);
  const { stock } = pane;

  if (stock === undefined) {
    return (
      <ClothingPaneFrame icon="inbox" title={STOCK_PANE_TITLE}>
        <ClothingPaneLoad error={pane.error} retrying={pane.retrying} onRetry={pane.retry} />
      </ClothingPaneFrame>
    );
  }

  const selectedId = pane.selected?.clothingVariantId ?? null;
  const rows = stock.variants.map((variant) => (
    <ClothingStockRow
      key={variant.clothingVariantId}
      variant={variant}
      selectedId={selectedId}
      onSelect={pane.select}
    />
  ));
  const list =
    stock.variants.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_STOCK_VARIANTS}
      </KkText>
    ) : (
      <KkPanel>{rows}</KkPanel>
    );
  const form = pane.selected === null ? null : <ClothingStockBookingForm pane={pane} />;

  return (
    <ClothingPaneFrame icon="inbox" title={STOCK_PANE_TITLE} context={stock.name}>
      {form}
      {list}
    </ClothingPaneFrame>
  );
};
