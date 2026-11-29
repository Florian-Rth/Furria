import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalList } from '../../../internal/rehearsal-paint';

export const KkRehearsalStepsGroup: FC<PropsWithChildren> = ({ children }) => (
  <Stack component="ol" sx={rehearsalList}>
    {children}
  </Stack>
);
