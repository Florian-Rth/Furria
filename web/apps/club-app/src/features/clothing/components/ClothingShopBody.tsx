import { KkEmptyState } from '@furria/ui/KkEmptyState';
import type { FC } from 'react';
import {
  SHOP_EMPTY_TEXT,
  SHOP_EMPTY_TITLE,
  SHOP_NO_MATCH_TEXT,
  SHOP_NO_MATCH_TITLE,
} from '../clothing-copy';
import type { ClothingShop } from '../hooks/use-clothing-shop';
import { ClothingLoadFailure } from './ClothingLoadFailure';
import { ClothingShopGrid } from './ClothingShopGrid';
import { ClothingShopSkeleton } from './ClothingShopSkeleton';

interface ClothingShopBodyProps {
  shop: ClothingShop;
}

export const ClothingShopBody: FC<ClothingShopBodyProps> = ({ shop }) => {
  if (shop.load.state === 'loading') {
    return <ClothingShopSkeleton />;
  }
  if (shop.load.state !== 'ready') {
    return <ClothingLoadFailure load={shop.load} />;
  }
  if (!shop.hasArticles) {
    return <KkEmptyState icon="wardrobe" title={SHOP_EMPTY_TITLE} description={SHOP_EMPTY_TEXT} />;
  }
  if (shop.articles.length === 0) {
    return <KkEmptyState title={SHOP_NO_MATCH_TITLE} description={SHOP_NO_MATCH_TEXT} />;
  }

  return <ClothingShopGrid articles={shop.articles} />;
};
