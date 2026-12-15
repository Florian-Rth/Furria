import { KkButton } from '@furria/ui/KkButton';
import { KkEmptyState } from '@furria/ui/KkEmptyState';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { CART_EMPTY_TEXT, CART_EMPTY_TITLE, TO_SHOP_LABEL } from '../clothing-copy';
import { CLOTHING_PATH } from '../clothing-paths';
import type { ClothingCartPage } from '../hooks/use-clothing-cart-page';
import { ClothingCartBody } from './ClothingCartBody';
import { ClothingDetailSkeleton } from './ClothingDetailSkeleton';
import { ClothingOrderPlaced } from './ClothingOrderPlaced';

interface ClothingCartContentProps {
  page: ClothingCartPage;
}

export const ClothingCartContent: FC<ClothingCartContentProps> = ({ page }) => {
  if (page.placed !== null) {
    return <ClothingOrderPlaced placed={page.placed} />;
  }
  if (!page.ready || (page.busy && page.rows.length === 0)) {
    return <ClothingDetailSkeleton />;
  }
  if (page.rows.length === 0) {
    const toShop = (
      <KkButton component={Link} to={CLOTHING_PATH}>
        {TO_SHOP_LABEL}
      </KkButton>
    );

    return (
      <KkEmptyState
        icon="shoppingBag"
        title={CART_EMPTY_TITLE}
        description={CART_EMPTY_TEXT}
        action={toShop}
      />
    );
  }

  return <ClothingCartBody page={page} />;
};
