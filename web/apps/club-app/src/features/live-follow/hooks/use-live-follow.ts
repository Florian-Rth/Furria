import { useMemberLiveEveningQuery } from '../api';
import type { FollowRead } from '../live-follow-view';
import { followReadOf } from '../live-follow-view';

export interface LiveFollow {
  read: FollowRead;
  isRetrying: boolean;
  retry: () => void;
}

export const useLiveFollow = (calendarEntryId: number | null): LiveFollow => {
  const query = useMemberLiveEveningQuery(calendarEntryId);

  const retry = (): void => {
    void query.refetch();
  };

  return {
    read: followReadOf(query.data, query.error),
    isRetrying: query.isFetching,
    retry,
  };
};
