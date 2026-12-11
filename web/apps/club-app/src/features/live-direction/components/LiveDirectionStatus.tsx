import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { FC } from 'react';
import type { DeskStatusView } from '../live-desk-view';

interface LiveDirectionStatusProps {
  status: DeskStatusView;
}

export const LiveDirectionStatus: FC<LiveDirectionStatusProps> = ({ status }) => (
  <KkLiveDesk.Status
    mode={status.mode}
    badge={status.badge}
    progress={status.progress}
    facts={status.facts}
  />
);
