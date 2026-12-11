import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { trackEdgeOf } from '../../../KkShell/internal/track-edge';
import type { KkSx } from '../../../kk-sx';

interface KkLiveFollowRootProps extends PropsWithChildren {
  label: string;
  sx?: KkSx;
}

export const KkLiveFollowRoot: FC<KkLiveFollowRootProps> = ({ label, sx, children }) => (
  <Box
    component="section"
    aria-label={label}
    data-kk-live-follow
    sx={[
      {
        display: 'grid',
        width: '100%',
        minWidth: 0,
        height: `calc(100dvh - ${trackEdgeOf('top')} - ${trackEdgeOf('bottom')})`,
        gridTemplateRows: 'auto minmax(0, 1fr) auto',
        gap: 1,
        overscrollBehavior: 'none',
        touchAction: 'manipulation',
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Box>
);
