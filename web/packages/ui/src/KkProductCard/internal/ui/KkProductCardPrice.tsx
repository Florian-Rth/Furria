import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

export const KkProductCardPrice: FC<PropsWithChildren> = ({ children }) => (
  <Typography component="span" variant="h3" sx={{ display: 'block', pt: 0.25 }}>
    {children}
  </Typography>
);
