import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { trackEdgeOf } from '../../../KkShell/internal/track-edge';
import type { KkSx } from '../../../kk-sx';

const SCREEN_HEIGHT = `calc(100dvh - ${trackEdgeOf('top')} - ${trackEdgeOf('bottom')})`;
const SPLIT = { xs: 'column', desktop: 'row' } as const;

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
    direction={SPLIT}
    sx={[
      { gap: 1.5, width: '100%', minWidth: 0, minHeight: SCREEN_HEIGHT },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Stack>
);
