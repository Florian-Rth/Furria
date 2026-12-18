import Box from '@mui/material/Box';
import type { FC } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';

const SHADE = 'color-mix(in srgb, var(--mui-palette-common-black) 78%, transparent)';
const PHONE_SHADE = 'color-mix(in srgb, var(--mui-palette-common-black) 90%, transparent)';
const CLEAR = 'color-mix(in srgb, var(--mui-palette-common-black) 0%, transparent)';
const DOCK = 'calc(var(--pin-dock-h, 0) * 1px)';

const fromBottom = `linear-gradient(to top, ${PHONE_SHADE} 0%, ${PHONE_SHADE} calc(${DOCK} + 10%), ${CLEAR} calc(${DOCK} + 42%))`;
const fromLeft = `linear-gradient(to right, ${SHADE} 0%, ${SHADE} 34%, ${CLEAR} 62%)`;

export const PinScrim: FC = () => (
  <Box
    aria-hidden
    sx={{
      position: 'fixed',
      inset: 0,
      zIndex: PIN_LAYERS.content,
      pointerEvents: 'none',
      opacity: 'var(--pin-scrim, 0)',
      transition: 'opacity 0.3s ease',
      '[data-pin-scrim="split"] > &': { backgroundImage: { xs: fromBottom, md: fromLeft } },
      '[data-pin-scrim="lower-third"] > &, [data-pin-scrim="under"] > &': {
        backgroundImage: fromBottom,
      },
      '[data-pin-scrim="none"] > &': { backgroundImage: 'none' },
    }}
  />
);
