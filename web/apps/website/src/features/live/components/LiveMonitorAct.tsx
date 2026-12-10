import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { MonitorActView } from '@/features/live/live-view';

interface LiveMonitorActProps {
  act: MonitorActView;
  size: 'call' | 'upcoming';
}

export const LiveMonitorAct: FC<LiveMonitorActProps> = ({ act, size }) => {
  const variant = size === 'call' ? 'h2' : 'h4';

  return (
    <Stack sx={{ gap: 0.25, minWidth: 0 }}>
      <Typography variant={variant} component="p" sx={{ overflowWrap: 'anywhere' }}>
        {act.name}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {act.meta}
      </Typography>
    </Stack>
  );
};
