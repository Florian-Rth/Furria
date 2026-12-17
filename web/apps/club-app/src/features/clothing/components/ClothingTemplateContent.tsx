import { KkEmptyState } from '@furria/ui/KkEmptyState';
import type { FC } from 'react';
import { ARTICLE_NOT_FOUND_TEXT } from '../clothing-copy';
import type { ClothingTemplatePage } from '../hooks/use-clothing-template-page';
import { NO_TEMPLATES_TEXT, NO_TEMPLATES_TITLE } from '../template-copy';
import { ClothingDetailSkeleton } from './ClothingDetailSkeleton';
import { ClothingLoadFailure } from './ClothingLoadFailure';
import { ClothingNotFound } from './ClothingNotFound';
import { ClothingTemplateBody } from './ClothingTemplateBody';

interface ClothingTemplateContentProps {
  page: ClothingTemplatePage;
}

export const ClothingTemplateContent: FC<ClothingTemplateContentProps> = ({ page }) => {
  if (page.article !== null && page.templateId !== null) {
    return <ClothingTemplateBody page={page} article={page.article} />;
  }
  if (page.article !== null) {
    return (
      <KkEmptyState icon="wardrobe" title={NO_TEMPLATES_TITLE} description={NO_TEMPLATES_TEXT} />
    );
  }
  if (page.load.state === 'missing') {
    return <ClothingNotFound text={ARTICLE_NOT_FOUND_TEXT} />;
  }
  if (page.load.state === 'failed') {
    return <ClothingLoadFailure load={page.load} />;
  }

  return <ClothingDetailSkeleton />;
};
