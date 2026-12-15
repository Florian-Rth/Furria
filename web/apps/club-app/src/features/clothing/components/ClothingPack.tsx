import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import { toImageSource } from '@furria/ui/image-source';
import { KkGarment } from '@furria/ui/KkGarment';
import type { KkSx } from '@furria/ui/kk-sx';
import type { FC, ReactNode } from 'react';
import type { Picture } from '@/lib/api/schemas';
import type { ClothingSilhouette } from '../clothing-enums';

const SQUARE = 1;

interface ClothingPackProps {
  silhouette: ClothingSilhouette;
  colourHex: string;
  photo: Picture | null;
  alt: string;
  side?: KkGarmentSide;
  sizes?: string;
  priority?: boolean;
  corner?: ReactNode;
  sx?: KkSx;
}

export const ClothingPack: FC<ClothingPackProps> = ({
  silhouette,
  colourHex,
  photo,
  alt,
  side = 'front',
  sizes,
  priority = false,
  corner = null,
  sx,
}) => {
  const image = toImageSource(photo, SQUARE, sizes);
  const view =
    image === null ? (
      <KkGarment.Figure silhouette={silhouette} colour={colourHex} side={side} label={alt} />
    ) : (
      <KkGarment.Photo image={image} alt={alt} priority={priority} />
    );

  return (
    <KkGarment sx={sx}>
      <KkGarment.View>{view}</KkGarment.View>
      {corner}
    </KkGarment>
  );
};
