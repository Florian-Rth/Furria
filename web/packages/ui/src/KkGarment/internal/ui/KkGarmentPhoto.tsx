import type { FC } from 'react';
import type { KkImageSource } from '../../../image-source';
import { KkPhoto } from '../../../KkPhoto';

interface KkGarmentPhotoProps {
  image: KkImageSource;
  alt: string;
  priority?: boolean;
}

export const KkGarmentPhoto: FC<KkGarmentPhotoProps> = ({ image, alt, priority = false }) => (
  <KkPhoto
    alt={alt}
    image={image}
    fill
    fit="contain"
    priority={priority}
    sx={{ backgroundColor: 'transparent' }}
  />
);
