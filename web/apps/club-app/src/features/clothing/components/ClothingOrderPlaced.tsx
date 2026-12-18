import { KkButton } from '@furria/ui/KkButton';
import { KkEmptyState } from '@furria/ui/KkEmptyState';
import Stack from '@mui/material/Stack';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { KEEP_SHOPPING_LABEL, PLACED_TITLE, TO_ORDER_LABEL } from '../clothing-copy';
import { CLOTHING_ORDER_PATH, CLOTHING_PATH } from '../clothing-paths';

import type { ClothingPlacedOrder } from '../hooks/use-clothing-cart-page';

interface ClothingOrderPlacedProps {
  placed: ClothingPlacedOrder;
}

export const ClothingOrderPlaced: FC<ClothingOrderPlacedProps> = ({ placed }) => {
  const params = { orderId: String(placed.clothingOrderId) };
  const actions = (
    <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
      <KkButton component={Link} to={CLOTHING_ORDER_PATH} params={params}>
        {TO_ORDER_LABEL}
      </KkButton>
      <KkButton variant="outlined" component={Link} to={CLOTHING_PATH}>
        {KEEP_SHOPPING_LABEL}
      </KkButton>
    </Stack>
  );

  return (
    <KkEmptyState
      icon="checkCircle"
      title={PLACED_TITLE}
      description={placed.summary}
      action={actions}
    />
  );
};
