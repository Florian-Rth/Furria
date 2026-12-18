import { KkChip } from '@furria/ui/KkChip';
import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import { CATEGORY_LABELS } from '@/features/clothing/clothing-copy';
import { ClothingPack } from '@/features/clothing/components/ClothingPack';
import { useClothingHubContext } from '../clothing-hub-context';
import {
  AUDIENCE_GONE,
  AUDIENCE_LABELS,
  euroOf,
  KIND_LABELS,
  NEUTRAL_COLOUR_HEX,
  variantsCountOf,
} from '../clothing-hub-copy';
import { ROW_THUMB } from '../hub-sizes';
import type { ManagedClothingArticleSummary } from '../schemas';
import { ClothingArticleRestore } from './ClothingArticleRestore';

const SEPARATOR = ' · ';
const THUMB_SIZES = '3rem';

interface ClothingArticleRowProps {
  article: ManagedClothingArticleSummary;
}

export const ClothingArticleRow: FC<ClothingArticleRowProps> = ({ article }) => {
  const hub = useClothingHubContext();
  const archived = article.archivedAt !== null;
  const span = article.kind === 'loan' ? KIND_LABELS.loan : euroOf(article.basePriceCents);
  const audience =
    article.audience === 'groups'
      ? article.groups.map((group) => group.name).join(', ')
      : AUDIENCE_LABELS.allMembers;
  const meta = [
    CATEGORY_LABELS[article.category],
    variantsCountOf(article.activeVariantCount, article.variantCount),
    audience,
  ].join(SEPARATOR);
  const thumb = (
    <ClothingPack
      silhouette={article.silhouette}
      colourHex={NEUTRAL_COLOUR_HEX}
      photo={article.frontPhoto}
      alt={article.name}
      sizes={THUMB_SIZES}
      sx={ROW_THUMB}
    />
  );
  const chip = article.audienceGone ? (
    <KkChip tone="gold" size="small">
      {AUDIENCE_GONE}
    </KkChip>
  ) : undefined;
  const actions = archived ? (
    <ClothingArticleRestore clothingArticleId={article.clothingArticleId} />
  ) : undefined;
  const selected =
    (hub.pane?.kind === 'article' || hub.pane?.kind === 'stock') &&
    hub.pane.clothingArticleId === article.clothingArticleId;
  const open = (): void => {
    hub.openArticle(article.clothingArticleId);
  };

  return (
    <KkFactRow
      title={article.name}
      span={span}
      meta={meta}
      thumb={thumb}
      chip={chip}
      actions={actions}
      dimmed={archived}
      highlight={selected}
      onSelect={open}
    />
  );
};
