import { KkPanel } from '@furria/ui/KkPanel';
import type { FC } from 'react';
import type { ManagedClothingOrder } from '../schemas';
import { ClothingOrderRow } from './ClothingOrderRow';

interface ClothingOrderListProps {
  orders: readonly ManagedClothingOrder[];
}

export const ClothingOrderList: FC<ClothingOrderListProps> = ({ orders }) => {
  if (orders.length === 0) {
    return null;
  }

  const rows = orders.map((order) => (
    <ClothingOrderRow key={order.clothingOrderId} order={order} />
  ));

  return <KkPanel>{rows}</KkPanel>;
};
