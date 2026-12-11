import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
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
        height: '100%',
        minHeight: 0,
        gridTemplateRows: 'auto minmax(0, 1fr)',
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
