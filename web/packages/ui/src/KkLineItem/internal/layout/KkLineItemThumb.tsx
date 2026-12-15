import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';

export const KkLineItemThumb: FC<PropsWithChildren> = ({ children }) => (
  <Box data-kk-line-item-thumb sx={{ width: { xs: '4.5rem', sm: '5rem' }, flexShrink: 0 }}>
    {children}
  </Box>
);
