import type { FC } from 'react';
import { useClothingArticleCreation } from '../api';
import { useClothingHubContext } from '../clothing-hub-context';
import { CREATE_LABEL, NEW_ARTICLE_TITLE } from '../clothing-hub-copy';
import { useArticleForm } from '../hooks/use-article-form';
import type { ClothingArticleFields } from '../requests';
import { ClothingArticleForm } from './ClothingArticleForm';
import { ClothingPaneFrame } from './ClothingPaneFrame';

export const ClothingNewArticlePane: FC = () => {
  const hub = useClothingHubContext();
  const creation = useClothingArticleCreation();
  const send = (fields: ClothingArticleFields): Promise<void> =>
    creation.mutateAsync(fields).then((created) => {
      hub.openArticle(created.clothingArticleId);
    });
  const form = useArticleForm({
    article: null,
    kindLocked: false,
    saving: creation.isPending,
    send,
  });

  return (
    <ClothingPaneFrame icon="wardrobe" title={NEW_ARTICLE_TITLE}>
      <ClothingArticleForm form={form} submitLabel={CREATE_LABEL} />
    </ClothingPaneFrame>
  );
};
