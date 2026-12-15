import { KkButton } from '@furria/ui/KkButton';
import { KkChip } from '@furria/ui/KkChip';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useClothingArticleChange } from '../api';
import { useClothingHubContext } from '../clothing-hub-context';
import { AUDIENCE_GONE, SAVE_LABEL, STOCK_LABEL } from '../clothing-hub-copy';
import { useArticleForm } from '../hooks/use-article-form';
import { PRINT_AREAS_ACTION } from '../print-copy';
import type { ClothingArticleFields } from '../requests';
import type { ManagedClothingArticle } from '../schemas';
import { ClothingArchivedArticle } from './ClothingArchivedArticle';
import { ClothingArticleArchive } from './ClothingArticleArchive';
import { ClothingArticleForm } from './ClothingArticleForm';
import { ClothingArticlePhotos } from './ClothingArticlePhotos';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingVariantsEditor } from './ClothingVariantsEditor';

interface ClothingArticleEditorProps {
  article: ManagedClothingArticle;
  refresh: () => void;
}

export const ClothingArticleEditor: FC<ClothingArticleEditorProps> = ({ article, refresh }) => {
  const hub = useClothingHubContext();
  const change = useClothingArticleChange();
  const send = (fields: ClothingArticleFields): Promise<void> =>
    change.mutateAsync({ clothingArticleId: article.clothingArticleId, fields });
  const form = useArticleForm({
    article,
    kindLocked: article.variants.some((variant) => variant.isReferenced),
    saving: change.isPending,
    send,
  });
  const openStock = (): void => {
    hub.openStock(article.clothingArticleId);
  };
  const audienceGone = article.audienceGone ? (
    <KkChip tone="gold" size="small" sx={{ alignSelf: 'flex-start' }}>
      {AUDIENCE_GONE}
    </KkChip>
  ) : null;
  const stockButton = (
    <KkButton variant="outlined" onClick={openStock}>
      {STOCK_LABEL}
    </KkButton>
  );
  const openPrintAreas = (): void => {
    hub.openPrintAreas(article.clothingArticleId);
  };
  const printAreasButton = article.isPersonalisable ? (
    <KkButton variant="outlined" onClick={openPrintAreas}>
      {PRINT_AREAS_ACTION}
    </KkButton>
  ) : null;

  if (article.archivedAt !== null) {
    return (
      <ClothingPaneFrame icon="wardrobe" title={article.name}>
        <ClothingArchivedArticle clothingArticleId={article.clothingArticleId} />
        {stockButton}
      </ClothingPaneFrame>
    );
  }

  return (
    <ClothingPaneFrame icon="wardrobe" title={article.name}>
      {audienceGone}
      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
        {stockButton}
        {printAreasButton}
        <ClothingArticleArchive clothingArticleId={article.clothingArticleId} />
      </Stack>
      <ClothingArticleForm form={form} submitLabel={SAVE_LABEL} />
      <ClothingArticlePhotos article={article} refresh={refresh} />
      <ClothingVariantsEditor key={article.variantsVersion} article={article} />
    </ClothingPaneFrame>
  );
};
