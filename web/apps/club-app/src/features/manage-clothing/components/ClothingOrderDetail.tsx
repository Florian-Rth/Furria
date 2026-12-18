import { KkButton } from '@furria/ui/KkButton';
import type { FC } from 'react';
import {
  fullNameOf,
  handOutTickedOf,
  ORDER_PANE_TITLE,
  orderHeadingOf,
} from '../clothing-hub-copy';
import { canHandOut } from '../hand-out-queue';
import type { OrderPane } from '../hooks/use-order-pane';
import { hasOpenDesignedLine } from '../plot-view';
import type { ManagedClothingOrder } from '../schemas';
import { ClothingOrderBlock } from './ClothingOrderBlock';
import { ClothingOrderPlotFiles } from './ClothingOrderPlotFiles';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPayments } from './ClothingPayments';

interface ClothingOrderDetailProps {
  order: ManagedClothingOrder;
  pane: OrderPane;
}

export const ClothingOrderDetail: FC<ClothingOrderDetailProps> = ({ order, pane }) => {
  const title = `${ORDER_PANE_TITLE} ${orderHeadingOf(order.clothingOrderId)}`;
  const context = fullNameOf(order.person);
  const handOut = order.lines.some(canHandOut) ? (
    <KkButton
      variant="contained"
      disabled={pane.tickedCount === 0}
      loading={pane.handingOut}
      onClick={pane.handOut}
    >
      {handOutTickedOf(pane.tickedCount)}
    </KkButton>
  ) : null;
  const plotFiles = hasOpenDesignedLine(order) ? (
    <ClothingOrderPlotFiles clothingOrderId={order.clothingOrderId} />
  ) : null;
  const payments =
    order.payments.length === 0 ? null : <ClothingPayments payments={order.payments} />;

  return (
    <ClothingPaneFrame icon="shoppingBag" title={title} context={context}>
      <ClothingOrderBlock
        order={order}
        ticked={pane.ticked}
        onToggle={pane.toggle}
        opensDetail={false}
      />
      {handOut}
      {plotFiles}
      {payments}
    </ClothingPaneFrame>
  );
};
