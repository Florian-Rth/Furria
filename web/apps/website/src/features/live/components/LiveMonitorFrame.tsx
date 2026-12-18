import { KK_DARK_SCHEME_ATTRIBUTE } from '@furria/ui/theme';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

const DARK_SCHEME = { [KK_DARK_SCHEME_ATTRIBUTE]: '' };

export const LiveMonitorFrame: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    component="main"
    {...DARK_SCHEME}
    sx={{
      position: 'relative',
      height: '100dvh',
      overflow: 'hidden',
      bgcolor: 'background.default',
      color: 'text.primary',
    }}
  >
    {children}
  </Stack>
);
