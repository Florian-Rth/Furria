import type { KkSheetAction } from '@furria/ui/sheet-actions';
import { useKkSheet } from '@furria/ui/sheet-store';
import { Link } from '@tanstack/react-router';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { useCurrentLiveQuery } from '../api';
import { LIVE_SHEET_ID, TO_DIRECTION_LABEL } from '../live-follow-copy';
import type { LiveFollow } from './use-live-follow';
import { useLiveFollow } from './use-live-follow';

export interface LiveSheet {
  title: string;
  follow: LiveFollow;
  direction: KkSheetAction | undefined;
}

const directionOf = (eventId: number): KkSheetAction => ({
  label: TO_DIRECTION_LABEL,
  component: Link,
  to: '/live-direction/$eventId',
  params: { eventId: String(eventId) },
});

export const useLiveSheet = (): LiveSheet | null => {
  const live = useCurrentLiveQuery().data?.live ?? null;
  const open = useKkSheet().openSheetId === LIVE_SHEET_ID;
  const directs = usePermissions().has(PERMISSION_KEYS.eventsLiveDirection);
  const follow = useLiveFollow(open && live !== null ? live.eventId : null);

  if (live === null) {
    return null;
  }

  return {
    title: live.title,
    follow,
    direction: directs ? directionOf(live.eventId) : undefined,
  };
};
