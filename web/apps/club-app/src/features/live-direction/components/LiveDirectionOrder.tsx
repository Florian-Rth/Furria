import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import { KkNumberedList } from '@furria/ui/KkNumberedList';
import type { KkPanelAction } from '@furria/ui/panel-action';
import Box from '@mui/material/Box';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { useLiveMoves } from '../hooks/use-live-moves';
import type { DeskCallView } from '../live-desk-view';
import {
  ADD_LABEL,
  ORDER_END,
  ORDER_HEAD,
  ORDER_LIST_LABEL,
  PLAYED_LIST_LABEL,
  toActsMeta,
  UPCOMING_EMPTY,
} from '../live-direction-copy';
import { LIVE_DIRECTION_HELP_SPOTS } from '../live-direction-help-copy';
import { isRunning } from '../live-direction-view';
import type { LiveDirectionEvent } from '../schemas';
import { LiveDirectionPlayedRow } from './LiveDirectionPlayedRow';
import { LiveDirectionUpcomingRow } from './LiveDirectionUpcomingRow';

const ORDER_BREAK = <KkLiveDesk.OrderBreak />;

interface LiveDirectionOrderProps {
  event: LiveDirectionEvent;
  rowCalls: ReadonlyMap<number, DeskCallView>;
}

export const LiveDirectionOrder: FC<LiveDirectionOrderProps> = ({ event, rowCalls }) => {
  const moves = useLiveMoves(event);
  const { played, upcoming } = moves.rows;
  const addAction: KkPanelAction = {
    label: ADD_LABEL,
    icon: 'add',
    emphasis: 'quiet',
    component: Link,
    to: '/live-direction/$eventId/add',
    params: { eventId: String(event.eventId) },
  };
  const action = isRunning(event.evening) ? addAction : undefined;
  const playedRows = played.map((row) => <LiveDirectionPlayedRow key={row.key} row={row} />);
  const playedList =
    playedRows.length === 0 ? null : (
      <KkNumberedList label={PLAYED_LIST_LABEL}>{playedRows}</KkNumberedList>
    );
  const orderBreak = playedRows.length === 0 ? null : ORDER_BREAK;
  const upcomingRows = upcoming.map((row) => (
    <LiveDirectionUpcomingRow
      key={row.key}
      row={row}
      moves={moves}
      call={rowCalls.get(row.line.act.actId)}
    />
  ));
  const empty =
    upcomingRows.length === 0 ? (
      <KkNumberedList.Empty>{UPCOMING_EMPTY}</KkNumberedList.Empty>
    ) : null;

  return (
    <KkLiveDesk.Panel
      label={ORDER_HEAD}
      meta={toActsMeta(event.lines.length)}
      action={action}
      fill
      flush
      landing={LIVE_DIRECTION_HELP_SPOTS.order}
    >
      {playedList}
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
