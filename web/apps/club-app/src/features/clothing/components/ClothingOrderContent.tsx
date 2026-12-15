import type { FC } from 'react';
import { ORDER_NOT_FOUND_TEXT } from '../clothing-copy';
import type { ClothingOrderPage } from '../hooks/use-clothing-order-page';
import { ClothingDetailSkeleton } from './ClothingDetailSkeleton';
import { ClothingLoadFailure } from './ClothingLoadFailure';
import { ClothingNotFound } from './ClothingNotFound';
import { ClothingOrderBody } from './ClothingOrderBody';

interface ClothingOrderContentProps {
  page: ClothingOrderPage;
}

export const ClothingOrderContent: FC<ClothingOrderContentProps> = ({ page }) => {
  if (page.order !== null && page.facts !== null) {
    return <ClothingOrderBody page={page} order={page.order} facts={page.facts} />;
  }
  if (page.load.state === 'missing' || page.title === null) {
    return <ClothingNotFound text={ORDER_NOT_FOUND_TEXT} />;
  }
  if (page.load.state === 'failed') {
    return <ClothingLoadFailure load={page.load} />;
  }

  return <ClothingDetailSkeleton />;
};
