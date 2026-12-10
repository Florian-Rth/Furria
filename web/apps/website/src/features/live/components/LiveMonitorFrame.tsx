import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const LiveMonitorFrame: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    component="main"
    sx={{
      minHeight: '100dvh',
      gap: { xs: 3, md: 5 },
      p: { xs: 3, md: 6 },
      bgcolor: 'background.default',
      color: 'text.primary',
    }}
  >
    {children}
  </Stack>
);
