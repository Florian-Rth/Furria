import { KkFormSection } from '@furria/ui/KkFormSection';
import Grid from '@mui/material/Grid';
import type { FC } from 'react';
import { PHOTOS_TITLE } from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { ManagedClothingArticle } from '../schemas';
import { ClothingPhotoDesk } from './ClothingPhotoDesk';

const HALF = { xs: 6 } as const;

interface ClothingArticlePhotosProps {
  article: ManagedClothingArticle;
  refresh: () => void;
}

export const ClothingArticlePhotos: FC<ClothingArticlePhotosProps> = ({ article, refresh }) => (
  <KkFormSection title={PHOTOS_TITLE} landing={CLOTHING_HUB_SPOTS.photos}>
    <Grid container spacing={1.5}>
      <Grid size={HALF}>
        <ClothingPhotoDesk
          clothingArticleId={article.clothingArticleId}
          side="front"
          editing={article.frontPhoto}
          alt={article.name}
          refresh={refresh}
        />
      </Grid>
      <Grid size={HALF}>
        <ClothingPhotoDesk
          clothingArticleId={article.clothingArticleId}
          side="back"
          editing={article.backPhoto}
          alt={article.name}
          refresh={refresh}
        />
      </Grid>
    </Grid>
  </KkFormSection>
);
