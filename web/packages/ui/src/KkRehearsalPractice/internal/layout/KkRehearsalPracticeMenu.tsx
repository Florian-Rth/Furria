import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalPracticeMenu: FC<PropsWithChildren> = ({ children }) => (
  <Stack sx={{ px: 2.5, pb: 2 }}>{children}</Stack>
);
