import Grid from '@mui/material/Grid';
import type { FC } from 'react';
import type { MyClothingOrderLine } from '../schemas';
import { ClothingPack } from './ClothingPack';

const THUMB_SIZE = { xs: 3, sm: 2 } as const;
const THUMB_IMAGE_SIZES = '6rem';

interface ClothingOrderThumbsProps {
  lines: readonly MyClothingOrderLine[];
}

export const ClothingOrderThumbs: FC<ClothingOrderThumbsProps> = ({ lines }) => {
  const thumbs = lines.map((line) => (
    <Grid key={line.clothingVariantId} size={THUMB_SIZE}>
      <ClothingPack
        silhouette={line.silhouette}
        colourHex={line.colourHex}
        photo={line.frontPhoto}
        alt={line.articleName}
        sizes={THUMB_IMAGE_SIZES}
      />
    </Grid>
  ));

  return (
    <Grid container spacing={1}>
      {thumbs}
    </Grid>
  );
};
