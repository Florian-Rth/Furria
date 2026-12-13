import type { FC } from 'react';
import { LIVE_DIRECTION_ORIGIN, LIVE_DIRECTION_TITLE } from '@/features/session/app-sections';
import { RequireScreenPermission } from '@/features/session/components/RequireScreenPermission';
import { ScreenNotFound } from '@/features/session/components/ScreenNotFound';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { parsePositiveId } from '@/lib/positive-id';
import { LiveDirectionMonitorsScreen } from './LiveDirectionMonitorsScreen';

interface LiveDirectionMonitorsPageProps {
  eventId: string;
}

export const LiveDirectionMonitorsPage: FC<LiveDirectionMonitorsPageProps> = ({ eventId }) => {
  const id = parsePositiveId(eventId);

  if (id === null) {
    return <ScreenNotFound />;
  }

  return (
    <RequireScreenPermission
      permissionKey={PERMISSION_KEYS.eventsLiveDirection}
      title={LIVE_DIRECTION_TITLE}
      origin={LIVE_DIRECTION_ORIGIN}
    >
      <LiveDirectionMonitorsScreen eventId={id} />
    </RequireScreenPermission>
  );
};
