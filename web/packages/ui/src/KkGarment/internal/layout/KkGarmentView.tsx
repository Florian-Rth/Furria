import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';

export const KkGarmentView: FC<PropsWithChildren> = ({ children }) => (
  <Box data-kk-garment-view sx={{ gridArea: '1 / 1', width: '82%', height: '82%', minWidth: 0 }}>
    {children}
  </Box>
);
