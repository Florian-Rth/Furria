import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { queryKeys } from '@/lib/query/reads';
import type { LiveCommandCall, LiveStart } from './requests';
import {
  requestLiveCommand,
  requestLiveDirectionEvent,
  requestLiveDirectionEvents,
  requestLiveStart,
} from './requests';
import type { LiveDirectionEvent, LiveDirectionEvents } from './schemas';

export type LiveDeskInput =
  | ({ kind: 'start' } & LiveStart)
  | ({ kind: 'command' } & LiveCommandCall);

export const useLiveDirectionEventsQuery = (): UseQueryResult<LiveDirectionEvents, Error> =>
  useQuery({
    queryKey: queryKeys.liveDirectionEvents,
    queryFn: () => withFreshAccessToken(requestLiveDirectionEvents),
  });

export const useLiveDirectionEventQuery = (
  eventId: number | null,
): UseQueryResult<LiveDirectionEvent, Error> =>
  useQuery({
    queryKey: queryKeys.liveDirectionEvent(eventId),
    queryFn:
      eventId === null
        ? skipToken
        : () =>
            withFreshAccessToken((accessToken) => requestLiveDirectionEvent(eventId, accessToken)),
  });

const requestLiveDesk = (input: LiveDeskInput, accessToken: string): Promise<LiveDirectionEvent> =>
  input.kind === 'start'
    ? requestLiveStart(input, accessToken)
    : requestLiveCommand(input, accessToken);

export const useLiveDeskMutation = (
  eventId: number,
): UseMutationResult<LiveDirectionEvent, Error, LiveDeskInput> => {
  const queryClient = useQueryClient();

  return useApiMutation({
    request: requestLiveDesk,
    changes: ['liveEvening'],
    key: ['live-desk', eventId],
    afterSuccess: (result: LiveDirectionEvent) => {
      queryClient.setQueryData(queryKeys.liveDirectionEvent(eventId), result);
    },
  });
};
