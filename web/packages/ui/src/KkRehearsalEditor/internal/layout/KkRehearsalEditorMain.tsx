import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalEditorMain: FC<PropsWithChildren> = ({ children }) => (
  <Grid size={8} sx={{ height: '100%', minWidth: 0 }}>
    <Stack sx={{ height: '100%', minHeight: 0, gap: 1.25 }}>{children}</Stack>
  </Grid>
);
