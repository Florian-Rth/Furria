import { KkDragGrip } from '@furria/ui/KkDragGrip';
import { KkIconButton } from '@furria/ui/KkIconButton';
import type { FC, KeyboardEvent, PointerEvent } from 'react';
import type { LiveMoves } from '../hooks/use-live-moves';
import { DRAG_LABEL, toTakeOutLabel } from '../live-direction-copy';
import type { LiveRowView } from '../live-direction-view';

interface LiveDirectionUpcomingTrailingProps {
  row: LiveRowView;
  moves: LiveMoves;
}

export const LiveDirectionUpcomingTrailing: FC<LiveDirectionUpcomingTrailingProps> = ({
  row,
  moves,
}) => {
  const takeOutLabel = toTakeOutLabel(row.line.act.name);
  const takeOut = (): void => {
    moves.takeOut(row.line.act.actId);
  };
  const startDrag = (event: PointerEvent<HTMLButtonElement>): void => {
    moves.drag.start(row.key, event);
  };
  const nudge = (event: KeyboardEvent<HTMLButtonElement>): void => {
    moves.drag.nudge(row.key, event);
  };

  return (
    <>
      <KkIconButton
        label={takeOutLabel}
        icon="subtract"
        size="small"
        disabled={moves.busy}
        onClick={takeOut}
      />
      <KkDragGrip
        icon="drag"
        label={DRAG_LABEL}
        gripKey={row.key}
        onPointerDown={startDrag}
        onKeyDown={nudge}
      />
    </>
  );
};
