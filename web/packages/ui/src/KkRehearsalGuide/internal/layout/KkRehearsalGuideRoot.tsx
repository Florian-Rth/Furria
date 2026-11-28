import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalGuideRoot: FC<PropsWithChildren> = ({ children }) => (
  <Stack sx={{ gap: 2, minWidth: 0 }}>{children}</Stack>
);
