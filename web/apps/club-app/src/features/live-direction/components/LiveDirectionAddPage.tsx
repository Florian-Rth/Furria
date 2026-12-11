import type { FC } from 'react';
import { LIVE_DIRECTION_ORIGIN, LIVE_DIRECTION_TITLE } from '@/features/session/app-sections';
import { RequireScreenPermission } from '@/features/session/components/RequireScreenPermission';
import { ScreenNotFound } from '@/features/session/components/ScreenNotFound';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { parsePositiveId } from '@/lib/positive-id';
import { LiveDirectionAddScreen } from './LiveDirectionAddScreen';

interface LiveDirectionAddPageProps {
  eventId: string;
}

export const LiveDirectionAddPage: FC<LiveDirectionAddPageProps> = ({ eventId }) => {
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
      <LiveDirectionAddScreen eventId={id} />
    </RequireScreenPermission>
  );
};
