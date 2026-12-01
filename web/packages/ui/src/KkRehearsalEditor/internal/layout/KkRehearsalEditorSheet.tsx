import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalEditorSheet: FC<PropsWithChildren> = ({ children }) => (
  <Stack sx={{ px: 2.5, pb: 2.5, gap: 1.5 }}>{children}</Stack>
);
