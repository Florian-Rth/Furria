import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { KkPanelAction } from '@furria/ui/panel-action';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import {
  MONITOR_CONNECT_LABEL,
  MONITORS_CONNECT_SHORT,
  MONITORS_HEAD,
  MONITORS_NONE,
  toMonitorTitle,
  toPairedMeta,
} from '../live-direction-copy';
import { LIVE_DIRECTION_HELP_SPOTS } from '../live-direction-help-copy';
import { isRunning } from '../live-direction-view';
import type { LiveDirectionEvent } from '../schemas';

const NONE = <KkLiveDesk.Row icon="monitor" title={MONITORS_NONE} state="dimmed" />;

interface LiveDirectionMonitorsProps {
  event: LiveDirectionEvent;
}

export const LiveDirectionMonitors: FC<LiveDirectionMonitorsProps> = ({ event }) => {
  const rows = event.monitors.map((monitor, index) => (
    <KkLiveDesk.Row
      key={monitor.monitorId}
      icon="monitor"
      title={toMonitorTitle(index)}
      meta={toPairedMeta(monitor.pairedAt)}
    />
  ));
  const shown = rows.length === 0 ? NONE : rows;
  const connect: KkPanelAction = {
    label: MONITORS_CONNECT_SHORT,
    ariaLabel: MONITOR_CONNECT_LABEL,
    icon: 'add',
    emphasis: 'quiet',
    component: Link,
    to: '/live-direction/$eventId/monitors',
    params: { eventId: String(event.eventId) },
  };
  const action = isRunning(event.evening) ? connect : undefined;

  return (
    <KkLiveDesk.Panel
      label={MONITORS_HEAD}
      action={action}
      landing={LIVE_DIRECTION_HELP_SPOTS.monitors}
    >
      <KkLiveDesk.Rows>{shown}</KkLiveDesk.Rows>
    </KkLiveDesk.Panel>
  );
};
