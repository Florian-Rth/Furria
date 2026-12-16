import { KkPhoto } from '@furria/ui/KkPhoto';
import type { FC } from 'react';
import type { PinFallbackStillImage } from '../pin-fallback-stills';

interface PinFallbackStillProps {
  still: PinFallbackStillImage;
  priority: boolean;
}

export const PinFallbackStill: FC<PinFallbackStillProps> = ({ still, priority }) => {
  const image = { src: still.src };

  return (
    <KkPhoto
      alt=""
      image={image}
      aspectRatio={still.aspectRatio}
      fit="contain"
      priority={priority}
    />
  );
};
