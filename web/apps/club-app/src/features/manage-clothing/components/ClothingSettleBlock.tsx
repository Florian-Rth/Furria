import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { ManagedClothingOrder } from '../schemas';
import { ClothingCashBox } from './ClothingCashBox';
import { ClothingOrderHead } from './ClothingOrderHead';
import { ClothingOrderMoney } from './ClothingOrderMoney';

interface ClothingSettleBlockProps {
  order: ManagedClothingOrder;
}

export const ClothingSettleBlock: FC<ClothingSettleBlockProps> = ({ order }) => (
  <Stack component="section" sx={{ minWidth: 0, gap: 0.5 }}>
    <ClothingOrderHead order={order} opensDetail />
    <ClothingOrderMoney order={order} />
    <ClothingCashBox clothingOrderId={order.clothingOrderId} owedCents={order.owedCents} />
  </Stack>
);
