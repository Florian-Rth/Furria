import Box from '@mui/material/Box';
import type { FC } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';
import { PIN_UV } from '../../../../pin-palette';
import { useFilmVar } from '../logic/use-film-var';

export const PinGateWash: FC = () => {
  const washRef = useFilmVar('--pin-gate-dim');

  return (
    <Box
      ref={washRef}
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: PIN_LAYERS.stage,
        background: `radial-gradient(ellipse 80% 70% at 50% 42%, transparent 30%, color-mix(in srgb, ${PIN_UV} 55%, var(--mui-palette-common-black)) 100%)`,
        opacity: 'calc(var(--pin-gate-dim, 0) * 0.75)',
        pointerEvents: 'none',
      }}
    />
  );
};
