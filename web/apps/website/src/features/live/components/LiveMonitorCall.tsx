import { KkEyebrow } from '@furria/ui/KkEyebrow';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { MONITOR_CALL_EYEBROW } from '@/features/live/live-copy';
import type { MonitorActView } from '@/features/live/live-view';
import { LiveMonitorAct } from './LiveMonitorAct';
import { LiveMonitorNoCall } from './LiveMonitorNoCall';

const NO_CALL = <LiveMonitorNoCall />;

interface LiveMonitorCallProps {
  call: MonitorActView | null;
}

export const LiveMonitorCall: FC<LiveMonitorCallProps> = ({ call }) => {
  const called = call === null ? NO_CALL : <LiveMonitorAct act={call} size="call" />;

  return (
    <Stack sx={{ gap: 1.5, minWidth: 0 }}>
      <KkEyebrow>{MONITOR_CALL_EYEBROW}</KkEyebrow>
      {called}
    </Stack>
  );
};
