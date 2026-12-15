import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

export const KkLineItemMeta: FC<PropsWithChildren> = ({ children }) => (
  <Typography
    component="span"
    variant="caption"
    sx={{ display: 'block', color: 'text.secondary', minWidth: 0 }}
  >
    {children}
  </Typography>
);
