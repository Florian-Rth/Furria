import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { CLOTHING_ORIGIN } from '@/features/clothing/clothing-paths';
import { ClothingFreeDesignPage } from '@/features/clothing/components/ClothingFreeDesignPage';
import { ClothingDesignerSearchSchema } from '@/features/clothing/schemas';
import { RequireAffiliation } from '@/features/session/components/RequireAffiliation';

const ClothingFreeDesignRoute: FC = () => {
  const { articleId } = Route.useParams();
  const { variant, redo } = Route.useSearch();
  const variantId = variant ?? null;
  const redoKey = redo ?? null;
  const pageKey = `${articleId}:${redoKey ?? ''}`;

  return (
    <RequireAffiliation origin={CLOTHING_ORIGIN}>
      <ClothingFreeDesignPage
        key={pageKey}
        articleId={articleId}
        variantId={variantId}
        redoKey={redoKey}
      />
    </RequireAffiliation>
  );
};

export const Route = createFileRoute('/_app/clothing_/articles/$articleId_/design')({
  validateSearch: ClothingDesignerSearchSchema,
  component: ClothingFreeDesignRoute,
});
