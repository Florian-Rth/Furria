import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiMutation } from '@/lib/api/api-mutation';
import { optimisticPatch } from '@/lib/api/optimistic-patch';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { queryKeys } from '@/lib/query/reads';
import { toWriteErrorMessage } from '@/lib/write-error';
import { MONITOR_CONNECTED, MONITOR_REMOVED } from './live-direction-copy';
import { withUpcoming } from './live-order';
import type {
  LiveCommandCall,
  LiveMonitorPairing,
  LiveMonitorRemoval,
  LiveStart,
  LiveUpcoming,
} from './requests';
import {
  requestLiveCommand,
  requestLiveDirectionEvent,
  requestLiveDirectionEvents,
  requestLiveMonitorPairing,
  requestLiveMonitorRemoval,
  requestLiveStart,
  requestLiveUpcoming,
} from './requests';
import type { LiveDirectionEvent, LiveDirectionEvents } from './schemas';

export type LiveDeskInput =
  | ({ kind: 'start' } & LiveStart)
  | ({ kind: 'command' } & LiveCommandCall);

export const liveDeskKeyOf = (eventId: number): readonly [string, number] => ['live-desk', eventId];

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
    key: liveDeskKeyOf(eventId),
    afterSuccess: (result: LiveDirectionEvent) => {
      queryClient.setQueryData(queryKeys.liveDirectionEvent(eventId), result);
    },
  });
};

const upcomingPatched = (
  current: LiveDirectionEvent | undefined,
  input: LiveUpcoming,
): LiveDirectionEvent | undefined =>
  current === undefined ? undefined : withUpcoming(current, input.actIds);

export const useLiveUpcomingMutation = (
  eventId: number,
): UseMutationResult<LiveDirectionEvent, Error, LiveUpcoming> => {
  const queryClient = useQueryClient();

  return useApiMutation({
    request: requestLiveUpcoming,
    changes: ['liveEvening', 'runningOrder'],
    key: liveDeskKeyOf(eventId),
    optimistic: [optimisticPatch(queryKeys.liveDirectionEvent(eventId), upcomingPatched)],
    notice: { failure: toWriteErrorMessage },
    afterSuccess: (result: LiveDirectionEvent) => {
      queryClient.setQueryData(queryKeys.liveDirectionEvent(eventId), result);
    },
  });
};

export const useLiveMonitorPairingMutation = (
  eventId: number,
): UseMutationResult<LiveDirectionEvent, Error, LiveMonitorPairing> => {
  const queryClient = useQueryClient();

  return useApiMutation({
    request: requestLiveMonitorPairing,
    changes: ['liveMonitor'],
    notice: { success: () => MONITOR_CONNECTED },
    afterSuccess: (result: LiveDirectionEvent) => {
      queryClient.setQueryData(queryKeys.liveDirectionEvent(eventId), result);
    },
  });
};

const monitorRemoved = (
  current: LiveDirectionEvent | undefined,
  input: LiveMonitorRemoval,
): LiveDirectionEvent | undefined =>
  current === undefined
    ? undefined
    : {
        ...current,
        monitors: current.monitors.filter((monitor) => monitor.monitorId !== input.monitorId),
      };

export const useLiveMonitorRemovalMutation = (
  eventId: number,
): UseMutationResult<void, Error, LiveMonitorRemoval> =>
  useApiMutation({
    request: requestLiveMonitorRemoval,
    changes: ['liveMonitor'],
    optimistic: [optimisticPatch(queryKeys.liveDirectionEvent(eventId), monitorRemoved)],
    notice: { success: () => MONITOR_REMOVED, failure: toWriteErrorMessage },
  });
