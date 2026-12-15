import type { FC } from 'react';
import { useManagedClothingArticleQuery } from '../api';
import { ARTICLE_PANE_TITLE } from '../clothing-hub-copy';
import { ClothingArticleEditor } from './ClothingArticleEditor';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';

interface ClothingArticlePaneProps {
  clothingArticleId: number;
}

export const ClothingArticlePane: FC<ClothingArticlePaneProps> = ({ clothingArticleId }) => {
  const query = useManagedClothingArticleQuery(clothingArticleId);
  const retry = (): void => {
    void query.refetch();
  };

  if (query.data !== undefined) {
    return <ClothingArticleEditor article={query.data} refresh={retry} />;
  }

  return (
    <ClothingPaneFrame icon="wardrobe" title={ARTICLE_PANE_TITLE}>
      <ClothingPaneLoad error={query.error} retrying={query.isFetching} onRetry={retry} />
    </ClothingPaneFrame>
  );
};
