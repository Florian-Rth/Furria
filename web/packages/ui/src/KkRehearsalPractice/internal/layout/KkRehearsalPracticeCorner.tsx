import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

export const KkRehearsalPracticeCorner: FC<PropsWithChildren> = ({ children }) => (
  <Stack
    direction="row"
    sx={{
      position: 'absolute',
      top: 0,
      right: 0,
      zIndex: 4,
      p: 1.25,
      gap: 0.75,
      alignItems: 'center',
    }}
  >
    {children}
  </Stack>
);
