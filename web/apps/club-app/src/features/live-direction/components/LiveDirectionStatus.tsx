import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { KkLiveDeskLink } from '@furria/ui/live-desk-types';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import type { DeskStatusView } from '../live-desk-view';

interface LiveDirectionStatusProps {
  eventId: number;
  status: DeskStatusView;
}

export const LiveDirectionStatus: FC<LiveDirectionStatusProps> = ({ eventId, status }) => {
  const monitor: KkLiveDeskLink = {
    label: status.monitorLabel,
    shortLabel: status.monitorShort,
    icon: 'monitor',
    component: Link,
    to: '/live-direction/$eventId/monitors',
    params: { eventId: String(eventId) },
  };

  return (
    <KkLiveDesk.Status
      mode={status.mode}
      badge={status.badge}
      progress={status.progress}
      progressShort={status.progressShort}
      segments={status.segments}
      monitor={monitor}
    />
  );
};
