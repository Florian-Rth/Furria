import { KkDensePanel } from '@furria/ui/KkDensePanel';
import Stack from '@mui/material/Stack';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { MONITOR_CONNECT_LABEL } from '../live-direction-copy';
import { LIVE_DIRECTION_HELP_SPOTS } from '../live-direction-help-copy';
import { isRunning } from '../live-direction-view';
import type { LiveDirectionEvent } from '../schemas';
import { LiveDirectionMonitorLine } from './LiveDirectionMonitorLine';
import { LiveDirectionMonitorList } from './LiveDirectionMonitorList';
import { LiveDirectionMonitorNone } from './LiveDirectionMonitorNone';

const HEAD_ID = 'live-direction-monitors';
const CONNECT_ANCHOR = <KkDensePanel.Icon name="add" tone="muted" />;

interface LiveDirectionMonitorsProps {
  event: LiveDirectionEvent;
}

export const LiveDirectionMonitors: FC<LiveDirectionMonitorsProps> = ({ event }) => {
  const lines = event.monitors.map((monitor, index) => (
    <LiveDirectionMonitorLine key={monitor.monitorId} monitor={monitor} index={index} />
  ));
  const shown = lines.length === 0 ? <LiveDirectionMonitorNone /> : lines;
  const params = { eventId: String(event.eventId) };
  const connect = isRunning(event.evening) ? (
    <KkDensePanel.Line
      anchor={CONNECT_ANCHOR}
      title={MONITOR_CONNECT_LABEL}
      accessibleLabel={MONITOR_CONNECT_LABEL}
      component={Link}
      to="/live-direction/$eventId/monitors"
      params={params}
    />
  ) : null;

  return (
    <Stack data-kk-landing={LIVE_DIRECTION_HELP_SPOTS.monitors} sx={{ minWidth: 0 }}>
      <LiveDirectionMonitorList headId={HEAD_ID}>
        {shown}
        {connect}
      </LiveDirectionMonitorList>
    </Stack>
  );
};
