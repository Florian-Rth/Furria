import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalGuidePoints: FC<PropsWithChildren> = ({ children }) => (
  <Stack component="ul" sx={{ gap: 1.75, m: 0, p: 0, listStyle: 'none', minWidth: 0 }}>
    {children}
  </Stack>
);
