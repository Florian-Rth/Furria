import { KkIconButton } from '@furria/ui/KkIconButton';
import type { FC } from 'react';
import { toMonitorRemoveLabel } from '../live-direction-copy';
import type { LiveMonitor } from '../schemas';

interface LiveDirectionMonitorRemoveProps {
  monitor: LiveMonitor;
  index: number;
  onRemove: (monitorId: number) => void;
}

export const LiveDirectionMonitorRemove: FC<LiveDirectionMonitorRemoveProps> = ({
  monitor,
  index,
  onRemove,
}) => {
  const label = toMonitorRemoveLabel(index);
  const remove = (): void => {
    onRemove(monitor.monitorId);
  };

  return <KkIconButton label={label} icon="close" size="small" onClick={remove} />;
};
