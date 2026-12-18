import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC } from 'react';
import { MONITORS_NONE } from '../live-direction-copy';

const ANCHOR = <KkDensePanel.Icon name="monitor" tone="muted" />;

export const LiveDirectionMonitorNone: FC = () => (
  <KkDensePanel.Line
    anchor={ANCHOR}
    title={MONITORS_NONE}
    state="dimmed"
    accessibleLabel={MONITORS_NONE}
  />
);
