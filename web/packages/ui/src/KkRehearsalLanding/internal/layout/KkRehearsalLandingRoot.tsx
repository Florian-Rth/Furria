import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from '../../../kk-sx';

const LANDING_WIDTH = '36rem';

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
    sx={[
      { gap: 1.5, width: '100%', minWidth: 0, maxWidth: LANDING_WIDTH, marginInline: 'auto' },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Stack>
);
