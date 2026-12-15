import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

export const KkLineItemTitle: FC<PropsWithChildren> = ({ children }) => (
  <Typography
    component="span"
    variant="body2"
    sx={{ display: 'block', fontWeight: 800, minWidth: 0, overflowWrap: 'anywhere' }}
  >
    {children}
  </Typography>
);
