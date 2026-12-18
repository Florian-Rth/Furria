import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { useChromeHeight } from '../logic/use-chrome-height';

export const PinPlayerDock: FC<PropsWithChildren> = ({ children }) => {
  const dockRef = useChromeHeight('dock');

  return (
    <Stack
      ref={dockRef}
      sx={(theme) => ({
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        mx: 'auto',
        maxWidth: { xs: theme.spacing(80), md: theme.spacing(96) },
        gap: 1,
        px: 2,
        pb: `calc(${theme.spacing(2)} + env(safe-area-inset-bottom))`,
        transition: 'opacity 0.6s ease',
        '[data-pin-chrome="breath"] &, [data-pin-chrome="hush"] &, [data-pin-chrome="film"][data-pin-peek="false"] &':
          {
            opacity: 0,
            visibility: 'hidden',
            transition: 'opacity 0.2s ease, visibility 0s linear 0.2s',
          },
      })}
    >
      {children}
    </Stack>
  );
};
