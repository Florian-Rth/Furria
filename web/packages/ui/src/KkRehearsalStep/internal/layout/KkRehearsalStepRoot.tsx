import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';

interface KkRehearsalStepRootProps extends PropsWithChildren {
  label: string;
}

export const KkRehearsalStepRoot: FC<KkRehearsalStepRootProps> = ({ label, children }) => (
  <Stack
    component="section"
    aria-label={label}
    data-kk-rehearsal-step
    sx={{ gap: 1.5, px: 2.5, pb: 2.5 }}
  >
    {children}
  </Stack>
);
