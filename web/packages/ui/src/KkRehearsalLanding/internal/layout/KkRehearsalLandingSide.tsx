import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

const SIDE_SHARE = '34%';

export const KkRehearsalLandingSide: FC<PropsWithChildren> = ({ children }) => (
  <Stack sx={{ gap: 1.5, flexShrink: 0, minWidth: 0, width: { xs: '100%', desktop: SIDE_SHARE } }}>
    {children}
  </Stack>
);
