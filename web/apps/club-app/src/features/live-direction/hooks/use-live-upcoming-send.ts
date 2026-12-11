import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/reads';
import { liveDeskKeyOf, useLiveUpcomingMutation } from '../api';
import { isRunning } from '../live-direction-view';
import type { LiveDirectionEvent } from '../schemas';

export interface LiveUpcomingSend {
  busy: boolean;
  latest: () => LiveDirectionEvent | undefined;
  send: (toActIds: (current: LiveDirectionEvent) => number[], afterSent?: () => void) => void;
}

export const useLiveUpcomingSend = (eventId: number): LiveUpcomingSend => {
  const queryClient = useQueryClient();
  const upcoming = useLiveUpcomingMutation(eventId);

  const latest = (): LiveDirectionEvent | undefined =>
    queryClient.getQueryData<LiveDirectionEvent>(queryKeys.liveDirectionEvent(eventId));

  const send = (
    toActIds: (current: LiveDirectionEvent) => number[],
    afterSent?: () => void,
  ): void => {
    const current = latest();
    const evening = current?.evening ?? null;
    const deskBusy = queryClient.isMutating({ mutationKey: liveDeskKeyOf(eventId) }) > 0;

    if (current === undefined || !isRunning(evening) || deskBusy) {
      return;
    }
    upcoming.mutate(
      {
        liveEveningId: evening.liveEveningId,
        version: evening.version,
        actIds: toActIds(current),
      },
      { onSuccess: afterSent },
    );
  };

  return { busy: upcoming.isPending, latest, send };
};
