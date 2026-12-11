import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkLiveFollowDockItems: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    component="ul"
    direction="row"
    data-kk-live-follow-dock-items
    sx={{ flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.25, m: 0, mt: 0.5, p: 0, listStyle: 'none' }}
  >
    {children}
  </Stack>
);
