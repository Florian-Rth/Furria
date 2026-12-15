import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { CLOTHING_ORIGIN, CLOTHING_TITLE } from '../clothing-paths';
import { useClothingCartActions } from '../hooks/use-clothing-actions';
import { useClothingArticlePage } from '../hooks/use-clothing-article-page';
import { ClothingArticleContent } from './ClothingArticleContent';
import { ClothingArticleHelp } from './ClothingArticleHelp';

interface ClothingArticlePageProps {
  articleId: string;
}

export const ClothingArticlePage: FC<ClothingArticlePageProps> = ({ articleId }) => {
  const page = useClothingArticlePage(articleId);
  const actions = useClothingCartActions();
  const help = toScreenHelp(<ClothingArticleHelp />);
  const title = page.article?.name ?? CLOTHING_TITLE;
  const action = page.article === null ? undefined : page.action;

  return (
    <KkScreen
      kind="detail"
      title={title}
      origin={CLOTHING_ORIGIN}
      actions={actions}
      action={action}
      help={help}
    >
      <ClothingArticleContent page={page} />
    </KkScreen>
  );
};
