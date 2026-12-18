import Box from '@mui/material/Box';
import type { FC, PropsWithChildren, RefCallback } from 'react';

interface PinSrFigureProps extends PropsWithChildren {
  textRef?: RefCallback<HTMLElement>;
}

export const PinSrFigure: FC<PinSrFigureProps> = ({ textRef, children }) => (
  <Box
    ref={textRef}
    component="span"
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
    {children}
  </Box>
);
