import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { MonitorActView } from '@/features/live/live-view';

type LiveMonitorActSize = 'call' | 'upcoming';

const NAME_VARIANTS = { call: 'display', upcoming: 'h1' } as const;
const META_VARIANTS = { call: 'h3', upcoming: 'subtitle1' } as const;

interface LiveMonitorActProps {
  act: MonitorActView;
  size: LiveMonitorActSize;
}

export const LiveMonitorAct: FC<LiveMonitorActProps> = ({ act, size }) => (
  <Stack sx={{ gap: 0.5, minWidth: 0 }}>
    <Typography variant={NAME_VARIANTS[size]} component="p" sx={{ overflowWrap: 'anywhere' }}>
      {act.name}
    </Typography>
    <Typography variant={META_VARIANTS[size]} component="p" sx={{ color: 'text.secondary' }}>
      {act.meta}
    </Typography>
  </Stack>
);
