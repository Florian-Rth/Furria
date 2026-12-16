import Box from '@mui/material/Box';
import type { FC } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';

const SHADE = 'color-mix(in srgb, var(--mui-palette-common-black) 78%, transparent)';
const CLEAR = 'color-mix(in srgb, var(--mui-palette-common-black) 0%, transparent)';

const fromBottom = `linear-gradient(to top, ${SHADE} 0%, ${SHADE} 12%, ${CLEAR} 46%)`;
const fromTop = `linear-gradient(to bottom, ${SHADE} 0%, ${SHADE} 10%, ${CLEAR} 42%)`;
const fromLeft = `linear-gradient(to right, ${SHADE} 0%, ${SHADE} 22%, ${CLEAR} 50%)`;

export const PinScrim: FC = () => (
  <Box
    aria-hidden
    sx={{
      position: 'fixed',
      inset: 0,
      zIndex: PIN_LAYERS.content,
      pointerEvents: 'none',
      opacity: 'var(--pin-scrim, 0)',
      '[data-pin-scrim="split"] > &': { backgroundImage: { xs: fromBottom, md: fromLeft } },
      '[data-pin-scrim="lower-third"] > &, [data-pin-scrim="under"] > &': {
        backgroundImage: fromBottom,
      },
      '[data-pin-scrim="top"] > &': { backgroundImage: { xs: fromTop, md: fromLeft } },
      '[data-pin-scrim="none"] > &': { backgroundImage: 'none' },
    }}
  />
);
