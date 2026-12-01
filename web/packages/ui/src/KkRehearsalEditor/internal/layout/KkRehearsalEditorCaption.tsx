import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalEditorCaption: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    direction="row"
    sx={{ minHeight: '1.75rem', minWidth: 0, alignItems: 'center', gap: 1, px: 0.5 }}
  >
    {children}
  </Stack>
);
