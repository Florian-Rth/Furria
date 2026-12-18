import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { SIDE_LABEL } from '../clothing-copy';
import type { ClothingArticlePage } from '../hooks/use-clothing-article-page';
import type { ClothingShopArticle } from '../schemas';
import { ClothingArticleFacts } from './ClothingArticleFacts';
import { ClothingArticleInfo } from './ClothingArticleInfo';
import { ClothingArticlePickers } from './ClothingArticlePickers';
import { ClothingPack } from './ClothingPack';
import { ClothingPersonaliseEntry } from './ClothingPersonaliseEntry';

const PACK_SIZES = '(min-width: 900px) 45vw, 100vw';
const HALF = { xs: 12, md: 6 } as const;

interface ClothingArticleBodyProps {
  page: ClothingArticlePage;
  article: ClothingShopArticle;
}

export const ClothingArticleBody: FC<ClothingArticleBodyProps> = ({ page, article }) => {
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
          <ClothingPersonaliseEntry withTemplate={page.personalise} freely={page.designFreely} />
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
