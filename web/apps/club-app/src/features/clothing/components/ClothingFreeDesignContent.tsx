import { KkEmptyState } from '@furria/ui/KkEmptyState';
import type { FC } from 'react';
import { ARTICLE_NOT_FOUND_TEXT } from '../clothing-copy';
import { NO_AREAS_TEXT, NO_AREAS_TITLE } from '../free-design-copy';
import type { ClothingFreeDesignPage } from '../hooks/use-clothing-free-design-page';
import { ClothingDetailSkeleton } from './ClothingDetailSkeleton';
import { ClothingFreeDesignEditor } from './ClothingFreeDesignEditor';
import { ClothingLoadFailure } from './ClothingLoadFailure';
import { ClothingNotFound } from './ClothingNotFound';

interface ClothingFreeDesignContentProps {
  page: ClothingFreeDesignPage;
}

export const ClothingFreeDesignContent: FC<ClothingFreeDesignContentProps> = ({ page }) => {
  if (page.article !== null) {
    return <ClothingFreeDesignEditor page={page} />;
  }
  if (page.load.state === 'ready') {
    return <KkEmptyState icon="wardrobe" title={NO_AREAS_TITLE} description={NO_AREAS_TEXT} />;
  }
  if (page.load.state === 'missing') {
    return <ClothingNotFound text={ARTICLE_NOT_FOUND_TEXT} />;
  }
  if (page.load.state === 'failed') {
    return <ClothingLoadFailure load={page.load} />;
  }

  return <ClothingDetailSkeleton />;
};
