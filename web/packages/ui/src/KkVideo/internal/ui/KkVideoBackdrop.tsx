import type { FC } from 'react';
import { KkPhoto } from '../../../KkPhoto';
import { kkTokens } from '../../../tokens';

const SCALE = kkTokens.overlay.videoBackdropScale;
const MIRRORED = `scale(-${SCALE}, ${SCALE})`;
const UPRIGHT = `scale(${SCALE})`;

interface KkVideoBackdropProps {
  poster: string | null;
  mirrored: boolean;
}

export const KkVideoBackdrop: FC<KkVideoBackdropProps> = ({ poster, mirrored }) => {
  if (poster === null) {
    return null;
  }

  const transform = mirrored ? MIRRORED : UPRIGHT;
  const image = { src: poster };

  return (
    <KkPhoto
      alt=""
      image={image}
      fill
      priority
      sx={{
        position: 'absolute',
        inset: 0,
        transform,
        filter: kkTokens.overlay.videoBackdropFilter,
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    />
  );
};
