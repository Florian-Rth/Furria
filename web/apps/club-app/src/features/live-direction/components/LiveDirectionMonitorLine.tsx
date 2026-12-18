import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC, ReactNode } from 'react';
import { toMonitorTitle, toPairedMeta } from '../live-direction-copy';
import type { LiveMonitor } from '../schemas';

const ANCHOR = <KkDensePanel.Icon name="monitor" tone="muted" />;

interface LiveDirectionMonitorLineProps {
  monitor: LiveMonitor;
  index: number;
  trailing?: ReactNode;
}

export const LiveDirectionMonitorLine: FC<LiveDirectionMonitorLineProps> = ({
  monitor,
  index,
  trailing,
}) => {
  const title = toMonitorTitle(index);
  const meta = toPairedMeta(monitor.pairedAt);

  return (
    <KkDensePanel.Line
      anchor={ANCHOR}
      title={title}
      meta={meta}
      trailing={trailing}
      accessibleLabel={title}
    />
  );
};
