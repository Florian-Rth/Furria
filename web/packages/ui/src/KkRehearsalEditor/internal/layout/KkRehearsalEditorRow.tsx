import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalEditorRow: FC<PropsWithChildren> = ({ children }) => (
  <Stack direction="row" sx={{ height: '3.5rem', minWidth: 0, gap: 1 }}>
    {children}
  </Stack>
);
