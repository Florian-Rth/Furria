import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkLiveDeskArea as KkLiveDeskAreaName } from '../../live-desk-types';
import { LIVE_DESK_GAP, LIVE_DESK_WIDE } from '../live-desk-paint';

interface KkLiveDeskAreaProps extends PropsWithChildren {
  area: KkLiveDeskAreaName;
  landing?: string;
}

export const KkLiveDeskArea: FC<KkLiveDeskAreaProps> = ({ area, landing, children }) => (
  <Stack
    data-kk-live-desk-area={area}
    data-kk-landing={landing}
    sx={(theme) => ({
      gridArea: area,
      minWidth: 0,
      gap: LIVE_DESK_GAP,
      [theme.breakpoints.up(LIVE_DESK_WIDE)]: { minHeight: 0 },
    })}
  >
    {children}
  </Stack>
);
