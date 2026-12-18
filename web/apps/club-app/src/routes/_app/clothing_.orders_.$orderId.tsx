import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { CLOTHING_ACCOUNT_ORIGIN } from '@/features/clothing/clothing-paths';
import { ClothingOrderPage } from '@/features/clothing/components/ClothingOrderPage';
import { RequireAffiliation } from '@/features/session/components/RequireAffiliation';

const ClothingOrderRoute: FC = () => {
  const { orderId } = Route.useParams();

  return (
    <RequireAffiliation origin={CLOTHING_ACCOUNT_ORIGIN}>
      <ClothingOrderPage orderId={orderId} />
    </RequireAffiliation>
  );
};

export const Route = createFileRoute('/_app/clothing_/orders_/$orderId')({
  component: ClothingOrderRoute,
});
