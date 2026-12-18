import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { CLOTHING_ORIGIN } from '@/features/clothing/clothing-paths';
import { ClothingOrdersPage } from '@/features/clothing/components/ClothingOrdersPage';
import { RequireAffiliation } from '@/features/session/components/RequireAffiliation';

const ClothingOrdersRoute: FC = () => (
  <RequireAffiliation origin={CLOTHING_ORIGIN}>
    <ClothingOrdersPage />
  </RequireAffiliation>
);

export const Route = createFileRoute('/_app/clothing_/orders')({ component: ClothingOrdersRoute });
