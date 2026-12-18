import Box from '@mui/material/Box';
import type { FC } from 'react';
import { useFilmVar } from '../logic/use-film-var';

export const PinPlayerVeil: FC = () => {
  const veilRef = useFilmVar('--pin-veil');

  return (
    <Box
      ref={veilRef}
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        bgcolor: 'common.black',
        opacity: 'var(--pin-veil, 0)',
        pointerEvents: 'none',
      }}
    />
  );
};
