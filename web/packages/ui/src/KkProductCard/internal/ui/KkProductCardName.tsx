import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

export const KkProductCardName: FC<PropsWithChildren> = ({ children }) => (
  <Typography
    component="span"
    variant="subtitle2"
    noWrap
    sx={{ display: 'block', fontWeight: 700, minWidth: 0 }}
  >
    {children}
  </Typography>
);
