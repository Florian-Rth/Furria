import { KkNote } from '@furria/ui/KkNote';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkPanelStack } from '@furria/ui/KkPanelStack';
import type { FC } from 'react';
import type { LiveMonitorsControl } from '../hooks/use-live-monitors';
import { MONITOR_CONNECT_LABEL, MONITORS_NOT_LIVE } from '../live-direction-copy';
import { LiveDirectionMonitorForm } from './LiveDirectionMonitorForm';
import { LiveDirectionMonitorLine } from './LiveDirectionMonitorLine';
import { LiveDirectionMonitorList } from './LiveDirectionMonitorList';
import { LiveDirectionMonitorNone } from './LiveDirectionMonitorNone';
import { LiveDirectionMonitorRemove } from './LiveDirectionMonitorRemove';

const HEAD_ID = 'live-direction-monitor-list';

interface LiveDirectionMonitorsShownProps {
  control: LiveMonitorsControl;
}

export const LiveDirectionMonitorsShown: FC<LiveDirectionMonitorsShownProps> = ({ control }) => {
  const connect = control.running ? (
    <LiveDirectionMonitorForm code={control.code} />
  ) : (
    <KkNote tone="hint" icon="info">
      {MONITORS_NOT_LIVE}
    </KkNote>
  );
  const lines = control.monitors.map((monitor, index) => {
    const remove = (
      <LiveDirectionMonitorRemove monitor={monitor} index={index} onRemove={control.remove} />
    );

    return (
      <LiveDirectionMonitorLine
        key={monitor.monitorId}
        monitor={monitor}
        index={index}
        trailing={remove}
      />
    );
  });
  const shown = lines.length === 0 ? <LiveDirectionMonitorNone /> : lines;

  return (
    <KkPanelStack density="dense">
      <KkPanelSection title={MONITOR_CONNECT_LABEL}>
        <KkPanel>{connect}</KkPanel>
      </KkPanelSection>
      <LiveDirectionMonitorList headId={HEAD_ID}>{shown}</LiveDirectionMonitorList>
    </KkPanelStack>
  );
};
