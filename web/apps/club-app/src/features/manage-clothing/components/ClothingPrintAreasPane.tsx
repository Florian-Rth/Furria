import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { useManagedClothingArticleQuery } from '../api';
import { ARCHIVED_FACT } from '../clothing-hub-copy';
import { PRINT_AREAS_ONLY_PERSONALISABLE, PRINT_AREAS_TITLE } from '../print-copy';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';
import { ClothingPrintAreasEditor } from './ClothingPrintAreasEditor';

interface ClothingPrintAreasPaneProps {
  clothingArticleId: number;
}

export const ClothingPrintAreasPane: FC<ClothingPrintAreasPaneProps> = ({ clothingArticleId }) => {
  const query = useManagedClothingArticleQuery(clothingArticleId);
  const retry = (): void => {
    void query.refetch();
  };
  const article = query.data;

  if (article === undefined) {
    return (
      <ClothingPaneFrame icon="area" title={PRINT_AREAS_TITLE}>
        <ClothingPaneLoad error={query.error} retrying={query.isFetching} onRetry={retry} />
      </ClothingPaneFrame>
    );
  }

  const refusal = article.archivedAt === null ? PRINT_AREAS_ONLY_PERSONALISABLE : ARCHIVED_FACT;
  const body =
    article.isPersonalisable && article.archivedAt === null ? (
      <ClothingPrintAreasEditor article={article} />
    ) : (
      <KkText variant="body2" tone="secondary">
        {refusal}
      </KkText>
    );

  return (
    <ClothingPaneFrame icon="area" title={PRINT_AREAS_TITLE} context={article.name}>
      {body}
    </ClothingPaneFrame>
  );
};
