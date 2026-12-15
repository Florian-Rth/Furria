import { KkScreen } from '@furria/ui/KkScreen';
import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import {
  CLOTHING_ARTICLE_PATH,
  CLOTHING_CART_PATH,
  CLOTHING_CART_TITLE,
  CLOTHING_TITLE,
} from '../clothing-paths';
import { useClothingTemplatePage } from '../hooks/use-clothing-template-page';
import { TEMPLATE_TITLE } from '../template-copy';
import { ClothingTemplateContent } from './ClothingTemplateContent';
import { ClothingTemplateHelp } from './ClothingTemplateHelp';

interface ClothingTemplatePageProps {
  articleId: string;
  variantId: number | null;
  redoKey: string | null;
}

const CART_ORIGIN: KkScreenOrigin = { label: CLOTHING_CART_TITLE, to: CLOTHING_CART_PATH };

export const ClothingTemplatePage: FC<ClothingTemplatePageProps> = ({
  articleId,
  variantId,
  redoKey,
}) => {
  const page = useClothingTemplatePage(articleId, variantId, redoKey);
  const help = toScreenHelp(<ClothingTemplateHelp />);
  const articleOrigin: KkScreenOrigin = {
    label: page.article?.name ?? CLOTHING_TITLE,
    to: CLOTHING_ARTICLE_PATH,
    params: { articleId },
  };
  const origin = page.isRedo ? CART_ORIGIN : articleOrigin;
  const action = page.slots.length === 0 ? undefined : page.action;

  return (
    <KkScreen kind="detail" title={TEMPLATE_TITLE} origin={origin} action={action} help={help}>
      <ClothingTemplateContent page={page} />
    </KkScreen>
  );
};
