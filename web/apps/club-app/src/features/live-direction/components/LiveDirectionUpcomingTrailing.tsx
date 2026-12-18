import { KkDragGrip } from '@furria/ui/KkDragGrip';
import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { KkLiveDeskCall } from '@furria/ui/live-desk-types';
import type { FC, KeyboardEvent, PointerEvent } from 'react';
import type { LiveMoves } from '../hooks/use-live-moves';
import { DRAG_LABEL, TAKE_OUT_HINT, toTakeOutLabel } from '../live-direction-copy';
import type { LiveRowView } from '../live-direction-view';

interface LiveDirectionUpcomingTrailingProps {
  row: LiveRowView;
  moves: LiveMoves;
  call: KkLiveDeskCall | null;
  editable: boolean;
}

export const LiveDirectionUpcomingTrailing: FC<LiveDirectionUpcomingTrailingProps> = ({
  row,
  moves,
  call,
  editable,
}) => {
  const takeOutLabel = toTakeOutLabel(row.line.act.name);
  const takeOut = (): void => {
    const { actId } = row.line.act;
    if (actId !== null) {
      moves.takeOut(actId);
    }
  };
  const startDrag = (event: PointerEvent<HTMLButtonElement>): void => {
    moves.drag.start(row.key, event);
  };
  const nudge = (event: KeyboardEvent<HTMLButtonElement>): void => {
    moves.drag.nudge(row.key, event);
  };
  const callMark = call === null ? null : <KkLiveDesk.CallMark call={call} />;
  const edits = editable ? (
    <>
      <KkLiveDesk.TakeOut
        hint={TAKE_OUT_HINT}
        label={takeOutLabel}
        disabled={moves.busy}
        onSelect={takeOut}
      />
      <KkDragGrip
        icon="drag"
        label={DRAG_LABEL}
        gripKey={row.key}
        onPointerDown={startDrag}
        onKeyDown={nudge}
      />
    </>
  ) : null;

  return (
    <>
      {callMark}
      {edits}
    </>
  );
};
