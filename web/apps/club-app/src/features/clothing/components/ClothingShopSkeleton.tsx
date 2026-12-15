import { KkSkeletonBlock } from '@furria/ui/KkSkeletonBlock';
import Grid from '@mui/material/Grid';
import type { FC } from 'react';

const PLACEHOLDERS = ['a', 'b', 'c', 'd'] as const;
const CELL_SIZE = { xs: 6, sm: 4, md: 3 } as const;

const CELLS = PLACEHOLDERS.map((key) => (
  <Grid key={key} size={CELL_SIZE}>
    <KkSkeletonBlock lines={4} />
  </Grid>
));

export const ClothingShopSkeleton: FC = () => (
  <Grid container columnSpacing={1.5} rowSpacing={2.5} aria-busy>
    {CELLS}
  </Grid>
);
