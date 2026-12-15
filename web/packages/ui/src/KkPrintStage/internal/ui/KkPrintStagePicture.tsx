import Box from '@mui/material/Box';
import type { FC } from 'react';
import type { KkImageSource } from '../../../image-source';
import type { KkGarmentSide, KkGarmentSilhouette } from '../../../KkGarment/garment-silhouette';
import { KkGarment } from '../../../KkGarment/KkGarment';

interface KkPrintStagePictureProps {
  silhouette: KkGarmentSilhouette;
  colour: string;
  image: KkImageSource | null;
  side: KkGarmentSide;
  label: string;
}

export const KkPrintStagePicture: FC<KkPrintStagePictureProps> = ({
  silhouette,
  colour,
  image,
  side,
  label,
}) => {
  const picture =
    image === null ? (
      <KkGarment.Figure silhouette={silhouette} colour={colour} side={side} label={label} />
    ) : (
      <KkGarment.Photo image={image} alt={label} />
    );

  return (
    <Box data-kk-print-stage-picture sx={{ position: 'absolute', inset: 0 }}>
      {picture}
    </Box>
  );
};
