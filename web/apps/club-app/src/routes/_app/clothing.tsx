import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { ClothingShopPage } from '@/features/clothing/components/ClothingShopPage';
import { ClothingShopSearchSchema } from '@/features/clothing/shop-search';
import { MORE_ORIGIN } from '@/features/session/app-sections';
import { RequireAffiliation } from '@/features/session/components/RequireAffiliation';

const ClothingShopRoute: FC = () => {
  const { filter } = Route.useSearch();

  return (
    <RequireAffiliation origin={MORE_ORIGIN}>
      <ClothingShopPage filter={filter} />
    </RequireAffiliation>
  );
};

export const Route = createFileRoute('/_app/clothing')({
  validateSearch: ClothingShopSearchSchema,
  component: ClothingShopRoute,
});
