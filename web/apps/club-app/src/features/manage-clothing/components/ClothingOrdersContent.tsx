import { KkSkeletonRow } from '@furria/ui/KkSkeletonRow';
import type { FC } from 'react';
import type { OrdersTab } from '../hooks/use-orders-tab';
import { ClothingLoadFailure } from './ClothingLoadFailure';
import { ClothingOrderList } from './ClothingOrderList';
import { ClothingQueue } from './ClothingQueue';

const SKELETON_ROWS = 6;

interface ClothingOrdersContentProps {
  tab: OrdersTab;
}

export const ClothingOrdersContent: FC<ClothingOrdersContentProps> = ({ tab }) => {
  const { state } = tab;

  switch (state.kind) {
    case 'loading':
      return <KkSkeletonRow count={SKELETON_ROWS} shape="select" />;
    case 'failed':
      return (
        <ClothingLoadFailure error={state.error} retrying={tab.retrying} onRetry={tab.retry} />
      );
    case 'queue':
      return <ClothingQueue persons={state.persons} tab={tab} />;
    case 'list':
      return <ClothingOrderList orders={state.orders} />;
  }
};
