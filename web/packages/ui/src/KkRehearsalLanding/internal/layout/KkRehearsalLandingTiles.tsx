import Grid from '@mui/material/Grid';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalRise } from '../../../internal/rehearsal-paint';

const TILES_DELAY_MS = 180;

export const KkRehearsalLandingTiles: FC<PropsWithChildren> = ({ children }) => (
  <Grid container spacing={1.5} sx={rehearsalRise(TILES_DELAY_MS)}>
    {children}
  </Grid>
);
