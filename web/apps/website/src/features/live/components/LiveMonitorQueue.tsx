import { KkEyebrow } from '@furria/ui/KkEyebrow';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { MONITOR_CALL_EYEBROW, MONITOR_UPCOMING_EYEBROW } from '@/features/live/live-copy';
import type { MonitorActView } from '@/features/live/live-view';
import { LiveMonitorAct } from './LiveMonitorAct';
import { LiveMonitorNoCall } from './LiveMonitorNoCall';

const NO_CALL = <LiveMonitorNoCall />;

interface LiveMonitorQueueProps {
  call: MonitorActView | null;
  upcoming: readonly MonitorActView[];
}

export const LiveMonitorQueue: FC<LiveMonitorQueueProps> = ({ call, upcoming }) => {
  const called = call === null ? NO_CALL : <LiveMonitorAct act={call} size="call" />;
  const following = upcoming.map((act) => (
    <LiveMonitorAct key={act.key} act={act} size="upcoming" />
  ));

  return (
    <Stack sx={{ gap: 4, minWidth: 0 }}>
      <Stack sx={{ gap: 1 }}>
        <KkEyebrow>{MONITOR_CALL_EYEBROW}</KkEyebrow>
        {called}
      </Stack>
      <Stack sx={{ gap: 1.5 }}>
        <KkEyebrow tone="muted">{MONITOR_UPCOMING_EYEBROW}</KkEyebrow>
        {following}
      </Stack>
    </Stack>
  );
};
