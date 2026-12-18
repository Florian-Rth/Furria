import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { CLOTHING_ORIGIN } from '@/features/clothing/clothing-paths';
import { ClothingCartPage } from '@/features/clothing/components/ClothingCartPage';
import { RequireAffiliation } from '@/features/session/components/RequireAffiliation';

const ClothingCartRoute: FC = () => (
  <RequireAffiliation origin={CLOTHING_ORIGIN}>
    <ClothingCartPage />
  </RequireAffiliation>
);

export const Route = createFileRoute('/_app/clothing_/cart')({ component: ClothingCartRoute });
