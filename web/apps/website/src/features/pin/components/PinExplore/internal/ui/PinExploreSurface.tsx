import Box from '@mui/material/Box';
import type { FC } from 'react';
import { usePinExploreSurface } from '../logic/use-pin-explore-surface';

export const PinExploreSurface: FC = () => {
  const surfaceRef = usePinExploreSurface();

  return (
    <Box
      ref={surfaceRef}
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        touchAction: 'none',
        cursor: 'grab',
        '&:active': { cursor: 'grabbing' },
      }}
    />
  );
};
