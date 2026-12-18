import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import type { FC } from 'react';
import { PIN_UV } from '../../../../pin-palette';

const RING_MASK =
  'linear-gradient(var(--mui-palette-common-black) 0 0) content-box, linear-gradient(var(--mui-palette-common-black) 0 0)';

const RING_TRACK = 'color-mix(in srgb, currentColor 22%, transparent)';

export const PinGateRing: FC = () => (
  <Box
    aria-hidden
    sx={(theme) => ({
      position: 'absolute',
      inset: theme.spacing(0.5),
      borderRadius: `${kkTokens.radius.pill}px`,
      p: 0.375,
      color: PIN_UV,
      background: `conic-gradient(from 0deg, currentColor calc(var(--pin-gate-p, 0) * 360deg), ${RING_TRACK} 0)`,
      mask: RING_MASK,
      maskComposite: 'exclude',
      WebkitMask: RING_MASK,
      WebkitMaskComposite: 'xor',
      pointerEvents: 'none',
      display: 'none',
      '[data-pin-gate="hold"][data-pin-counting="true"] &': { display: 'block' },
      '[data-pin-holding="true"] > &': { color: 'common.white' },
    })}
  />
);
