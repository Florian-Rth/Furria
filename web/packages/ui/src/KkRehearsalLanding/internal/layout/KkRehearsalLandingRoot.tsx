import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from '../../../kk-sx';

interface KkRehearsalLandingRootProps extends PropsWithChildren {
  label: string;
  sx?: KkSx;
}

export const KkRehearsalLandingRoot: FC<KkRehearsalLandingRootProps> = ({
  label,
  sx,
  children,
}) => (
  <Stack
    component="section"
    aria-label={label}
    data-kk-rehearsal-landing
    sx={[{ gap: 1.5, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    {children}
  </Stack>
);
