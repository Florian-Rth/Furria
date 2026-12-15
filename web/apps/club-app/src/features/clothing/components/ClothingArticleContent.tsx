import type { FC } from 'react';
import { ARTICLE_NOT_FOUND_TEXT } from '../clothing-copy';
import type { ClothingArticlePage } from '../hooks/use-clothing-article-page';
import { ClothingArticleBody } from './ClothingArticleBody';
import { ClothingDetailSkeleton } from './ClothingDetailSkeleton';
import { ClothingLoadFailure } from './ClothingLoadFailure';
import { ClothingNotFound } from './ClothingNotFound';

interface ClothingArticleContentProps {
  page: ClothingArticlePage;
}

export const ClothingArticleContent: FC<ClothingArticleContentProps> = ({ page }) => {
  if (page.article !== null) {
    return <ClothingArticleBody page={page} article={page.article} />;
  }
  if (page.load.state === 'missing') {
    return <ClothingNotFound text={ARTICLE_NOT_FOUND_TEXT} />;
  }
  if (page.load.state === 'failed') {
    return <ClothingLoadFailure load={page.load} />;
  }

  return <ClothingDetailSkeleton />;
};
