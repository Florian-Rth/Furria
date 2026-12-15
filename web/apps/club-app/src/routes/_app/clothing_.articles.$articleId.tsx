import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { CLOTHING_ORIGIN } from '@/features/clothing/clothing-paths';
import { ClothingArticlePage } from '@/features/clothing/components/ClothingArticlePage';
import { RequireAffiliation } from '@/features/session/components/RequireAffiliation';

const ClothingArticleRoute: FC = () => {
  const { articleId } = Route.useParams();

  return (
    <RequireAffiliation origin={CLOTHING_ORIGIN}>
      <ClothingArticlePage key={articleId} articleId={articleId} />
    </RequireAffiliation>
  );
};

export const Route = createFileRoute('/_app/clothing_/articles/$articleId')({
  component: ClothingArticleRoute,
});
