import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { useChromeHeight } from '../logic/use-chrome-height';

export const PinPlayerTop: FC<PropsWithChildren> = ({ children }) => {
  const topRef = useChromeHeight('top');

  return (
    <Stack
      ref={topRef}
      sx={(theme) => ({
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        gap: 1,
        px: { xs: 2, md: 4 },
        pt: `calc(${theme.spacing(1)} + env(safe-area-inset-top))`,
        opacity: 0,
        visibility: 'hidden',
        transition: 'opacity 0.6s ease, visibility 0s linear 0.6s',
        '[data-pin-chrome="film"] &': {
          opacity: 0.35,
          visibility: 'visible',
          transition: 'opacity 0.6s ease',
        },
        '[data-pin-chrome="stop"] &': {
          opacity: 1,
          visibility: 'visible',
          transition: 'opacity 0.6s ease',
        },
      })}
    >
      {children}
    </Stack>
  );
};
