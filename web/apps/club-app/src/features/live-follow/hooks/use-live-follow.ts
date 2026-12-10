import { useMemberLiveEveningQuery } from '../api';
import { FOLLOW_FALLBACK_TITLE } from '../live-follow-copy';
import type { FollowRead } from '../live-follow-view';
import { followReadOf } from '../live-follow-view';

export interface LiveFollow {
  read: FollowRead;
  title: string;
  isRetrying: boolean;
  retry: () => void;
}

export const useLiveFollow = (calendarEntryId: number): LiveFollow => {
  const query = useMemberLiveEveningQuery(calendarEntryId);

  const retry = (): void => {
    void query.refetch();
  };

  return {
    read: followReadOf(query.data, query.error),
    title: query.data?.title ?? FOLLOW_FALLBACK_TITLE,
    isRetrying: query.isFetching,
    retry,
  };
};
