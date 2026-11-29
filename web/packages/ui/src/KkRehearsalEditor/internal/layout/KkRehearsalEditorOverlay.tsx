import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalEditorOverlay: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    direction="row"
    role="status"
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 4,
      p: 1.25,
      gap: 0.75,
      alignItems: 'flex-start',
      justifyContent: 'flex-end',
      pointerEvents: 'none',
      '& > *': { pointerEvents: 'auto' },
    }}
  >
    {children}
  </Stack>
);
