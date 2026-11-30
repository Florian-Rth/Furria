import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalLandingFootEnd: FC<PropsWithChildren> = ({ children }) => (
  <Stack direction="row" sx={{ ml: 'auto', alignItems: 'center', gap: 0.5 }}>
    {children}
  </Stack>
);
