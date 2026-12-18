import Box from '@mui/material/Box';
import type { FC } from 'react';
import { useFilmHold } from '../logic/use-film-hold';

export const PinHoldAnchor: FC = () => {
  const anchorRef = useFilmHold();

  return <Box ref={anchorRef} component="span" aria-hidden sx={{ display: 'none' }} />;
};
