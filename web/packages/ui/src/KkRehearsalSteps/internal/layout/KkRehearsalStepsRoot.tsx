import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from '../../../kk-sx';

interface KkRehearsalStepsRootProps extends PropsWithChildren {
  label: string;
  sx?: KkSx;
}

export const KkRehearsalStepsRoot: FC<KkRehearsalStepsRootProps> = ({ label, sx, children }) => (
  <Stack
    component="section"
    aria-label={label}
    data-kk-rehearsal-steps
    sx={[{ minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    {children}
  </Stack>
);
