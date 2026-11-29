import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalEditorRows: FC<PropsWithChildren> = ({ children }) => (
  <Stack sx={{ minWidth: 0 }}>{children}</Stack>
);
