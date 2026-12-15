import Grid from '@mui/material/Grid';
import type { FC } from 'react';
import type { ClothingCatalogueArticle } from '../schemas';
import { ClothingArticleCard } from './ClothingArticleCard';

const CELL_SIZE = { xs: 6, sm: 4, md: 3 } as const;

interface ClothingShopGridProps {
  articles: readonly ClothingCatalogueArticle[];
}

export const ClothingShopGrid: FC<ClothingShopGridProps> = ({ articles }) => {
  const cells = articles.map((article) => (
    <Grid key={article.clothingArticleId} size={CELL_SIZE}>
      <ClothingArticleCard article={article} />
    </Grid>
  ));

  return (
    <Grid container columnSpacing={1.5} rowSpacing={2.5}>
      {cells}
    </Grid>
  );
};
