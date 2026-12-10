import type { UseQueryResult } from '@tanstack/react-query';
import { skipToken, useQuery } from '@tanstack/react-query';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { queryKeys } from '@/lib/query/reads';
import { requestCurrentLive, requestMemberLiveEvening } from './requests';
import type { CurrentLive, MemberLiveEvening } from './schemas';

export const useMemberLiveEveningQuery = (
  calendarEntryId: number | null,
): UseQueryResult<MemberLiveEvening, Error> =>
  useQuery({
    queryKey: queryKeys.memberLiveEvening(calendarEntryId),
    queryFn:
      calendarEntryId === null
        ? skipToken
        : () =>
            withFreshAccessToken((accessToken) =>
              requestMemberLiveEvening(calendarEntryId, accessToken),
            ),
  });

export const useCurrentLiveQuery = (): UseQueryResult<CurrentLive, Error> =>
  useQuery({
    queryKey: queryKeys.currentLive,
    queryFn: () => withFreshAccessToken(requestCurrentLive),
  });
