import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import type { FC } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';
import { PIN_GOLD } from '../../../../pin-palette';
import { PIN_RAIL_START, PIN_RAIL_TICKS } from '../../../../pin-rail';

const RAIL_FADE_IN = 40;
const RAIL_OPACITY = 0.7;

const TICKS = PIN_RAIL_TICKS.map((tick) => ({ key: tick, sx: { left: `${tick * 100}%` } }));

export const PinActRail: FC = () => (
  <Box
    aria-hidden
    sx={(theme) => ({
      position: 'fixed',
      top: 'env(safe-area-inset-top)',
      left: 0,
      right: 0,
      height: kkTokens.line.hair,
      zIndex: PIN_LAYERS.rail,
      pointerEvents: 'none',
      opacity: `calc(${RAIL_OPACITY} * clamp(0, (var(--pin-page-p, 0) - ${PIN_RAIL_START}) * ${RAIL_FADE_IN}, 1))`,
      bgcolor: 'divider',
      '&::after': {
        content: '""',
        position: 'absolute',
        inset: 0,
        bgcolor: PIN_GOLD,
        transformOrigin: 'left center',
        transform: 'scaleX(var(--pin-page-p, 0))',
      },
      '& > span': {
        position: 'absolute',
        top: 0,
        width: kkTokens.line.hair,
        height: theme.spacing(0.75),
        bgcolor: 'text.secondary',
      },
    })}
  >
    {TICKS.map((tick) => (
      <Box key={tick.key} component="span" sx={tick.sx} />
    ))}
  </Box>
);
