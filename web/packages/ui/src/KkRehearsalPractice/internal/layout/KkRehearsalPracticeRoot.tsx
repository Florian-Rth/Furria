import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalScreen } from '../../../internal/rehearsal-screen';

interface KkRehearsalPracticeRootProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalPracticeRoot: FC<KkRehearsalPracticeRootProps> = ({ label, children }) => (
  <Stack
    component="section"
    aria-label={label}
    data-kk-rehearsal-practice
    sx={{ ...rehearsalScreen, gap: 1.5 }}
  >
    {children}
  </Stack>
);
