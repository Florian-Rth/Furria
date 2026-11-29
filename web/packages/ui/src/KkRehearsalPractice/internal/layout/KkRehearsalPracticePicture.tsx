import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { fullscreenPaint } from '../../../internal/fullscreen-paint';
import { rehearsalCard } from '../../../internal/rehearsal-paint';
import { kkTokens } from '../../../tokens';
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
      position: 'relative',
      flex: '1 1 0',
      minHeight: '10rem',
      ...rehearsalCard,
      borderRadius: `${kkTokens.radius.base}px`,
      isolation: 'isolate',
      ...fullscreenPaint(theme),
    })}
  >
    {children}
  </Box>
);
