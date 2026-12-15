import { KkScreen } from '@furria/ui/KkScreen';
import { KkVisuallyHidden } from '@furria/ui/KkVisuallyHidden';
import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import {
  CLOTHING_ARTICLE_PATH,
  CLOTHING_CART_PATH,
  CLOTHING_CART_TITLE,
  CLOTHING_TITLE,
} from '../clothing-paths';
import { FREE_DESIGN_TITLE } from '../free-design-copy';
import { useClothingFreeDesignPage } from '../hooks/use-clothing-free-design-page';
import { ClothingFreeDesignContent } from './ClothingFreeDesignContent';
import { ClothingFreeDesignHelp } from './ClothingFreeDesignHelp';

const CART_ORIGIN: KkScreenOrigin = { label: CLOTHING_CART_TITLE, to: CLOTHING_CART_PATH };

interface ClothingFreeDesignPageProps {
  articleId: string;
  variantId: number | null;
  redoKey: string | null;
}

export const ClothingFreeDesignPage: FC<ClothingFreeDesignPageProps> = ({
  articleId,
  variantId,
  redoKey,
}) => {
  const page = useClothingFreeDesignPage(articleId, variantId, redoKey);
  const help = toScreenHelp(<ClothingFreeDesignHelp />);
  const articleOrigin: KkScreenOrigin = {
    label: page.article?.name ?? CLOTHING_TITLE,
    to: CLOTHING_ARTICLE_PATH,
    params: { articleId },
  };
  const origin = page.isRedo ? CART_ORIGIN : articleOrigin;
  const action = page.article === null ? undefined : page.action;

  return (
    <KkScreen
      kind="fullscreen"
      title={FREE_DESIGN_TITLE}
      origin={origin}
      action={action}
      help={help}
    >
      <KkVisuallyHidden component="h1">{FREE_DESIGN_TITLE}</KkVisuallyHidden>
      <ClothingFreeDesignContent page={page} />
    </KkScreen>
  );
};
