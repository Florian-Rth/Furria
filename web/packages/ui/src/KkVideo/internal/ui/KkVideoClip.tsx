import Box from '@mui/material/Box';
import type { FC } from 'react';
import { useClipLoop } from '../use-clip-loop';

const MIRRORED = { transform: 'scaleX(-1)' } as const;
const UPRIGHT = { transform: 'none' } as const;

interface KkVideoClipProps {
  label: string;
  source: string;
  poster: string;
  fromSeconds: number;
  toSeconds: number;
  mirrored: boolean;
}

export const KkVideoClip: FC<KkVideoClipProps> = ({
  label,
  source,
  poster,
  fromSeconds,
  toSeconds,
  mirrored,
}) => {
  const videoRef = useClipLoop(source, fromSeconds, toSeconds);
  const face = mirrored ? MIRRORED : UPRIGHT;

  return (
    <Box
      component="video"
      ref={videoRef}
      aria-label={label}
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      poster={poster}
      src={source}
      data-kk-video-clip
      style={face}
      sx={{
        position: 'absolute',
        inset: 0,
        display: 'block',
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        pointerEvents: 'none',
      }}
    />
  );
};
