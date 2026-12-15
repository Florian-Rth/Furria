import type { FC } from 'react';
import { ORDER_PANE_TITLE } from '../clothing-hub-copy';
import { useOrderPane } from '../hooks/use-order-pane';
import { ClothingOrderDetail } from './ClothingOrderDetail';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';

interface ClothingOrderPaneProps {
  clothingOrderId: number;
}

export const ClothingOrderPane: FC<ClothingOrderPaneProps> = ({ clothingOrderId }) => {
  const pane = useOrderPane(clothingOrderId);

  if (pane.order !== null) {
    return <ClothingOrderDetail order={pane.order} pane={pane} />;
  }

  return (
    <ClothingPaneFrame icon="shoppingBag" title={ORDER_PANE_TITLE}>
      <ClothingPaneLoad error={pane.error} retrying={pane.retrying} onRetry={pane.retry} />
    </ClothingPaneFrame>
  );
};
