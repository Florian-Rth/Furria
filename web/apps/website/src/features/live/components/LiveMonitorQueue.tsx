import { KkEyebrow } from '@furria/ui/KkEyebrow';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { MONITOR_UPCOMING_EYEBROW } from '@/features/live/live-copy';
import type { MonitorActView } from '@/features/live/live-view';
import { LiveMonitorAct } from './LiveMonitorAct';

interface LiveMonitorQueueProps {
  upcoming: readonly MonitorActView[];
}

export const LiveMonitorQueue: FC<LiveMonitorQueueProps> = ({ upcoming }) => {
  const following = upcoming.map((act) => (
    <LiveMonitorAct key={act.key} act={act} size="upcoming" />
  ));

  return (
    <Stack sx={{ gap: 2.5, minWidth: 0 }}>
      <KkEyebrow tone="muted">{MONITOR_UPCOMING_EYEBROW}</KkEyebrow>
      {following}
    </Stack>
  );
};
