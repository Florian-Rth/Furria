import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { ClothingOrdersPage } from '../hooks/use-clothing-orders-page';
import { ClothingDetailSkeleton } from './ClothingDetailSkeleton';
import { ClothingLoadFailure } from './ClothingLoadFailure';
import { ClothingLoansSection } from './ClothingLoansSection';
import { ClothingOrdersSection } from './ClothingOrdersSection';

interface ClothingOrdersContentProps {
  page: ClothingOrdersPage;
}

export const ClothingOrdersContent: FC<ClothingOrdersContentProps> = ({ page }) => {
  if (page.load.state === 'loading') {
    return <ClothingDetailSkeleton />;
  }
  if (page.load.state !== 'ready') {
    return <ClothingLoadFailure load={page.load} />;
  }

  return (
    <Stack sx={{ gap: 3 }}>
      <ClothingOrdersSection orders={page.orders} />
      <ClothingLoansSection loans={page.loans} />
    </Stack>
  );
};
