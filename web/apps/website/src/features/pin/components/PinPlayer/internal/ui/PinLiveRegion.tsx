import Box from '@mui/material/Box';
import type { FC } from 'react';
import { useFilmLive } from '../logic/use-film-live';

export const PinLiveRegion: FC = () => {
  const text = useFilmLive();

  return (
    <Box
      role="status"
      aria-live="polite"
      aria-atomic
      sx={{
        position: 'absolute',
        width: '1px',
        height: '1px',
        p: 0,
        m: '-1px',
        border: 0,
        clipPath: 'inset(50%)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </Box>
  );
};
