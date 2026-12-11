import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import { KkNumberedList } from '@furria/ui/KkNumberedList';
import type { KkPanelAction } from '@furria/ui/panel-action';
import Box from '@mui/material/Box';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { useId, useState } from 'react';
import { useLiveMoves } from '../hooks/use-live-moves';
import { useOrderEditing } from '../hooks/use-order-editing';
import type { DeskRowCall } from '../live-desk-view';
import {
  ADD_LABEL,
  EDIT_DONE_LABEL,
  EDIT_ORDER_LABEL,
  NOW_TAG,
  ORDER_END,
  ORDER_HEAD,
  ORDER_LIST_LABEL,
  PLAYED_LIST_LABEL,
  toActsMeta,
  UPCOMING_EMPTY,
} from '../live-direction-copy';
import { LIVE_DIRECTION_HELP_SPOTS } from '../live-direction-help-copy';
import { playedFoldOf } from '../live-direction-view';
import type { LiveDirectionEvent } from '../schemas';
import { LiveDirectionPlayedRow } from './LiveDirectionPlayedRow';
import { LiveDirectionUpcomingRow } from './LiveDirectionUpcomingRow';

const ORDER_BREAK = <KkLiveDesk.OrderBreak />;
const NOW_MARK = <KkLiveDesk.NowTag label={NOW_TAG} />;

interface LiveDirectionOrderProps {
  event: LiveDirectionEvent;
  rowCall: DeskRowCall | null;
}

export const LiveDirectionOrder: FC<LiveDirectionOrderProps> = ({ event, rowCall }) => {
  const moves = useLiveMoves(event);
  const editing = useOrderEditing(moves.canEdit);
  const [isFoldOpen, setFoldOpen] = useState(false);
  const foldId = useId();
  const { played, upcoming } = moves.rows;
  const fold = playedFoldOf(played);
  const addAction: KkPanelAction = {
    label: ADD_LABEL,
    icon: 'add',
    emphasis: 'quiet',
    component: Link,
    to: '/live-direction/$eventId/add',
    params: { eventId: String(event.eventId) },
  };
  const editAction: KkPanelAction = {
    label: EDIT_ORDER_LABEL,
    icon: 'edit',
    emphasis: 'quiet',
    onClick: editing.start,
  };
  const doneAction: KkPanelAction = {
    label: EDIT_DONE_LABEL,
    icon: 'check',
    emphasis: 'strong',
    onClick: editing.stop,
  };
  const editingActions = [addAction, doneAction];
  const restingActions = moves.canEdit ? [editAction] : [];
  const actions = editing.editing ? editingActions : restingActions;
  const toggleFold = (): void => {
    setFoldOpen((open) => !open);
  };
  const foldRow =
    fold.label === null ? null : (
      <KkLiveDesk.Fold
        label={fold.label}
        open={isFoldOpen}
        controls={foldId}
        onToggle={toggleFold}
      />
    );
  const doneRows = fold.done.map((row) => <LiveDirectionPlayedRow key={row.key} row={row} />);
  const doneList =
    isFoldOpen && doneRows.length > 0 ? (
      <KkNumberedList label={PLAYED_LIST_LABEL}>{doneRows}</KkNumberedList>
    ) : null;
  const stageList =
    fold.onStage === undefined ? null : (
      <KkNumberedList label={NOW_TAG}>
        <LiveDirectionPlayedRow row={fold.onStage} trailing={NOW_MARK} />
      </KkNumberedList>
    );
  const orderBreak = played.length === 0 ? null : ORDER_BREAK;
  const upcomingRows = upcoming.map((row) => {
    const call = rowCall !== null && rowCall.actId === row.line.act.actId ? rowCall.call : null;

    return (
      <LiveDirectionUpcomingRow
        key={row.key}
        row={row}
        moves={moves}
        call={call}
        editable={editing.editing}
      />
    );
  });
  const empty =
    upcomingRows.length === 0 ? (
      <KkNumberedList.Empty>{UPCOMING_EMPTY}</KkNumberedList.Empty>
    ) : null;

  return (
    <KkLiveDesk.Panel
      label={ORDER_HEAD}
      meta={toActsMeta(event.lines.length)}
      actions={actions}
      fill
      flush
      landing={LIVE_DIRECTION_HELP_SPOTS.order}
    >
      {foldRow}
      <Box id={foldId}>{doneList}</Box>
      {stageList}
      {orderBreak}
      <Box ref={moves.drag.listRef} sx={{ minWidth: 0 }}>
        <KkNumberedList label={ORDER_LIST_LABEL}>
          {upcomingRows}
          {empty}
        </KkNumberedList>
      </Box>
      <KkLiveDesk.OrderEnd label={ORDER_END} />
    </KkLiveDesk.Panel>
  );
};
