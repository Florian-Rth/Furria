import Grid from '@mui/material/Grid';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalLandingCell: FC<PropsWithChildren> = ({ children }) => (
  <Grid size="grow" sx={{ minWidth: 0 }}>
    {children}
  </Grid>
);
