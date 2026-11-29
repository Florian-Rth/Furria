import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { fullscreenPaint } from '../../../internal/fullscreen-paint';
import { rehearsalPicture } from '../../../internal/rehearsal-paint';
import type { KkFullscreen } from '../../../use-kk-fullscreen';

interface KkRehearsalPracticePictureProps extends PropsWithChildren {
  label: string;
  fullscreen: KkFullscreen;
}

export const KkRehearsalPracticePicture: FC<KkRehearsalPracticePictureProps> = ({
  label,
  fullscreen,
  children,
}) => (
  <Box
    ref={fullscreen.target}
    role="group"
    aria-label={label}
    data-kk-fullscreen={fullscreen.active}
    sx={(theme) => ({
      ...rehearsalPicture,
      minHeight: '10rem',
      ...fullscreenPaint(theme),
    })}
  >
    {children}
  </Box>
);
