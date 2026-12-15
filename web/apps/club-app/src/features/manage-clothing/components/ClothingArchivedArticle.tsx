import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { ARCHIVED_FACT } from '../clothing-hub-copy';
import { ClothingArticleRestore } from './ClothingArticleRestore';

interface ClothingArchivedArticleProps {
  clothingArticleId: number;
}

export const ClothingArchivedArticle: FC<ClothingArchivedArticleProps> = ({
  clothingArticleId,
}) => (
  <>
    <KkText variant="body2" tone="secondary">
      {ARCHIVED_FACT}
    </KkText>
    <ClothingArticleRestore clothingArticleId={clothingArticleId} />
  </>
);
