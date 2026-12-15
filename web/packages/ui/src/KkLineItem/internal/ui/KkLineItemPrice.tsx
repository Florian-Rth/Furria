import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

export const KkLineItemPrice: FC<PropsWithChildren> = ({ children }) => (
  <Typography
    component="span"
    variant="body2"
    sx={{
      flexShrink: 0,
      fontWeight: 800,
      whiteSpace: 'nowrap',
      fontVariantNumeric: 'tabular-nums',
    }}
  >
    {children}
  </Typography>
);
