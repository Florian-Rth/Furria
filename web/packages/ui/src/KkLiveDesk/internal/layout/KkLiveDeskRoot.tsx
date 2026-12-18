import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { trackEdgeOf } from '../../../KkShell/internal/track-edge';
import { LIVE_DESK_GAP, LIVE_DESK_WIDE } from '../live-desk-paint';

interface KkLiveDeskRootProps extends PropsWithChildren {
  label: string;
}

export const KkLiveDeskRoot: FC<KkLiveDeskRootProps> = ({ label, children }) => (
  <Box
    component="section"
    aria-label={label}
    data-kk-live-desk
    sx={(theme) => ({
      display: 'grid',
      width: '100%',
      minWidth: 0,
      gap: LIVE_DESK_GAP,
      gridTemplateColumns: 'minmax(0, 1fr)',
      gridTemplateAreas: '"stage" "order"',
      [theme.breakpoints.up(LIVE_DESK_WIDE)]: {
        height: `calc(100dvh - ${trackEdgeOf('top')} - ${trackEdgeOf('bottom')})`,
        gridTemplateColumns: 'minmax(0, 7fr) minmax(0, 5fr)',
        gridTemplateRows: 'minmax(0, 1fr)',
        gridTemplateAreas: '"order stage"',
      },
    })}
  >
    {children}
  </Box>
);
