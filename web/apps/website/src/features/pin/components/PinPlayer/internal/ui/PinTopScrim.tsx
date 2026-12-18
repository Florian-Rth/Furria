import Box from '@mui/material/Box';
import type { FC } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';

const SHADE = 'color-mix(in srgb, var(--mui-palette-common-black) 72%, transparent)';
const CLEAR = 'color-mix(in srgb, var(--mui-palette-common-black) 0%, transparent)';
const SHOWN = '[data-pin-chrome="stop"] &, [data-pin-chrome="film"] &';

export const PinTopScrim: FC = () => (
  <Box
    aria-hidden
    sx={(theme) => ({
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: PIN_LAYERS.content,
      height: `calc(env(safe-area-inset-top) + ${theme.spacing(16)})`,
      pointerEvents: 'none',
      backgroundImage: `linear-gradient(to bottom, ${SHADE} 0%, ${SHADE} 45%, ${CLEAR} 100%)`,
      opacity: 0,
      transition: 'opacity 0.6s ease',
      [SHOWN]: { opacity: 1 },
      '[data-pin-chrome="breath"] &, [data-pin-chrome="hush"] &': { opacity: 0 },
    })}
  />
);
