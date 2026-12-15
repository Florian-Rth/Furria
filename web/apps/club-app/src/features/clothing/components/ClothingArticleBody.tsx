import { KkButton } from '@furria/ui/KkButton';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkIcon } from '@furria/ui/KkIcon';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { SIDE_LABEL } from '../clothing-copy';
import type { ClothingArticlePage } from '../hooks/use-clothing-article-page';
import type { ClothingShopArticle } from '../schemas';
import { PERSONALISE_LABEL } from '../template-copy';
import { ClothingArticleFacts } from './ClothingArticleFacts';
import { ClothingArticleInfo } from './ClothingArticleInfo';
import { ClothingArticlePickers } from './ClothingArticlePickers';
import { ClothingPack } from './ClothingPack';

const PACK_SIZES = '(min-width: 900px) 45vw, 100vw';
const HALF = { xs: 12, md: 6 } as const;

interface ClothingArticleBodyProps {
  page: ClothingArticlePage;
  article: ClothingShopArticle;
}

const PERSONALISE_ICON = <KkIcon name="edit" />;

export const ClothingArticleBody: FC<ClothingArticleBodyProps> = ({ page, article }) => {
  const personalise =
    page.personalise === null ? null : (
      <KkButton variant="outlined" startIcon={PERSONALISE_ICON} onClick={page.personalise}>
        {PERSONALISE_LABEL}
      </KkButton>
    );

  return (
    <Grid container columnSpacing={4} rowSpacing={2.5}>
      <Grid size={HALF}>
        <Stack sx={{ gap: 1.25 }}>
          <ClothingPack
            silhouette={article.silhouette}
            colourHex={page.packColourHex}
            photo={page.photo}
            alt={article.name}
            side={page.side}
            sizes={PACK_SIZES}
            priority
          />
          <KkChoiceChips
            label={SIDE_LABEL}
            choices={page.sideChoices}
            value={page.side}
            onChange={page.pickSide}
          />
        </Stack>
      </Grid>
      <Grid size={HALF}>
        <Stack sx={{ gap: 3 }}>
          <ClothingArticleInfo article={article} price={page.price} />
          <ClothingArticlePickers page={page} />
          {personalise}
          <ClothingArticleFacts
            availability={page.availability}
            batchFact={page.batchFact}
            holdsOpenLoan={article.holdsOpenLoan}
          />
        </Stack>
      </Grid>
    </Grid>
  );
};
