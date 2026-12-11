import { useNotifyReachQuery } from '@/features/calendar/api';
import { toNotifyReachLine } from '@/features/calendar/calendar-labels';
import type { NotifyReachQuery } from '@/features/calendar/notify-reach';
import { useClubGroupReach } from '@/features/whatsapp/hooks/use-club-group-reach';

const CLUB_REACH_QUERY: NotifyReachQuery = {
  kind: 'event',
  audience: 'club',
  audienceGroupIds: [],
  audiencePersonIds: [],
};

const CLUB_REACH = { audience: 'club', asks: false } as const;

export const useClubNotifyReachLine = (isOffered: boolean): string => {
  const reach = useNotifyReachQuery(isOffered ? CLUB_REACH_QUERY : null);
  const clubGroupLinked = useClubGroupReach(isOffered);

  return toNotifyReachLine(CLUB_REACH, reach.data?.people ?? null, clubGroupLinked);
};
