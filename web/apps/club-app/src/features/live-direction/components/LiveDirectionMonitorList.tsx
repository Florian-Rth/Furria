import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC, PropsWithChildren } from 'react';
import { MONITORS_HEAD } from '../live-direction-copy';

interface LiveDirectionMonitorListProps extends PropsWithChildren {
  headId: string;
}

export const LiveDirectionMonitorList: FC<LiveDirectionMonitorListProps> = ({
  headId,
  children,
}) => (
  <KkDensePanel material="club" labelledBy={headId}>
    <KkDensePanel.Head id={headId} label={MONITORS_HEAD} />
    <KkDensePanel.Lines>{children}</KkDensePanel.Lines>
  </KkDensePanel>
);
