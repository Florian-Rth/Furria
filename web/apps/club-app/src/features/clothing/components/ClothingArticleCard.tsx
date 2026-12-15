import { KkGarment } from '@furria/ui/KkGarment';
import { KkProductCard } from '@furria/ui/KkProductCard';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { LOAN_TAG } from '../clothing-copy';
import { CLOTHING_ARTICLE_PATH } from '../clothing-paths';
import type { ClothingCatalogueArticle } from '../schemas';
import { cardViewOf } from '../shop-view';
import { ClothingPack } from './ClothingPack';

const CARD_IMAGE_SIZES = '(min-width: 900px) 22vw, 46vw';

interface ClothingArticleCardProps {
  article: ClothingCatalogueArticle;
}

export const ClothingArticleCard: FC<ClothingArticleCardProps> = ({ article }) => {
  const view = cardViewOf(article);
  const params = { articleId: String(article.clothingArticleId) };
  const corner = view.isLoan ? (
    <KkGarment.Corner>
      <KkGarment.Tag>{LOAN_TAG}</KkGarment.Tag>
    </KkGarment.Corner>
  ) : null;
  const groups =
    view.groupsLabel === null ? null : <KkProductCard.Meta>{view.groupsLabel}</KkProductCard.Meta>;
  const price =
    view.price === null ? null : <KkProductCard.Price>{view.price}</KkProductCard.Price>;

  return (
    <KkProductCard component={Link} to={CLOTHING_ARTICLE_PATH} params={params}>
      <ClothingPack
        silhouette={article.silhouette}
        colourHex={view.colourHex}
        photo={article.frontPhoto}
        alt={article.name}
        sizes={CARD_IMAGE_SIZES}
        corner={corner}
      />
      <KkProductCard.Body>
        <KkProductCard.Name>{article.name}</KkProductCard.Name>
        <KkProductCard.Swatches colours={view.colourHexes} label={view.coloursLabel} />
        {groups}
        {price}
      </KkProductCard.Body>
    </KkProductCard>
  );
};
