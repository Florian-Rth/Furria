import { useKkNotice } from '@furria/ui/KkNotice';
import type { PlannerDrag } from '@/features/running-order/hooks/use-planner-drag';
import { usePlannerDrag } from '@/features/running-order/hooks/use-planner-drag';
import type { RunningOrderDraft } from '@/features/running-order/types';
import { toTakenOutNotice, UNDO_LABEL } from '../live-direction-copy';
import type { LiveRowsView } from '../live-direction-view';
import { isRunning, liveRowsOf } from '../live-direction-view';
import {
  draftUpcomingOf,
  liveDraftOf,
  liveFindingsOf,
  upcomingActIdsOf,
  withActBack,
  withActOut,
} from '../live-order';
import type { LiveDirectionEvent } from '../schemas';
import { useLiveUpcomingSend } from './use-live-upcoming-send';

export interface LiveMoves {
  canEdit: boolean;
  busy: boolean;
  rows: LiveRowsView;
  drag: PlannerDrag;
  takeOut: (actId: number) => void;
}

export const useLiveMoves = (event: LiveDirectionEvent): LiveMoves => {
  const raiseNotice = useKkNotice();
  const { busy, latest, send } = useLiveUpcomingSend(event.eventId);
  const draft = liveDraftOf(event);
  const canEdit = isRunning(event.evening);

  const apply = (next: RunningOrderDraft): void => {
    send(() => draftUpcomingOf(next));
  };

  const drag = usePlannerDrag(draft, apply);

  const takeOut = (actId: number): void => {
    const lines = latest()?.lines ?? event.lines;
    const at = upcomingActIdsOf(lines).indexOf(actId);
    const name = lines.find((line) => line.actId === actId)?.name ?? '';

    if (at < 0) {
      return;
    }
    send(
      (current) => withActOut(upcomingActIdsOf(current.lines), actId),
      () => {
        raiseNotice({
          tone: 'success',
          message: toTakenOutNotice(name),
          actions: [
            {
              id: 'undo',
              label: UNDO_LABEL,
              onSelect: () => {
                send((current) => withActBack(upcomingActIdsOf(current.lines), actId, at));
              },
            },
          ],
        });
      },
    );
  };

  return {
    canEdit,
    busy,
    rows: liveRowsOf(draft, event.lines, liveFindingsOf(event)),
    drag,
    takeOut,
  };
};
