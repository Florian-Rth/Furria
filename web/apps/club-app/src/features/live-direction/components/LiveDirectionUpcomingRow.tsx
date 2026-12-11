import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { KkListRowState } from '@furria/ui/KkNumberedList';
import { KkNumberedList } from '@furria/ui/KkNumberedList';
import type { FC } from 'react';
import { PlannerDragReadoutView } from '@/features/running-order/components/PlannerDragReadoutView';
import { PlannerLineMark } from '@/features/running-order/components/PlannerLineMark';
import type { LiveMoves } from '../hooks/use-live-moves';
import type { DeskCallView } from '../live-desk-view';
import { OPEN_LABEL } from '../live-direction-copy';
import type { LiveRowView } from '../live-direction-view';
import { LiveDirectionRowFact } from './LiveDirectionRowFact';
import { LiveDirectionUpcomingTrailing } from './LiveDirectionUpcomingTrailing';

interface LiveDirectionUpcomingRowProps {
  row: LiveRowView;
  moves: LiveMoves;
  call: DeskCallView | undefined;
}

export const LiveDirectionUpcomingRow: FC<LiveDirectionUpcomingRowProps> = ({
  row,
  moves,
  call,
}) => {
  const { drag } = moves;
  const { act } = row.line;
  const lifted = drag.draggingKeys.includes(row.key);
  const state: KkListRowState = lifted ? 'lifted' : 'rest';
  const leads = drag.draggingKeys[0] === row.key;
  const dragNumber = drag.numberOf(row.key);
  const number = String(dragNumber ?? row.index + 1);
  const numberFrom = dragNumber === null ? null : String(row.index + 1);
  const dropEdge = drag.drop?.key === row.key ? drag.drop.edge : null;
  const readout = drag.readout;
  const fact =
    leads && readout !== null ? (
      <PlannerDragReadoutView readout={readout} />
    ) : (
      <LiveDirectionRowFact row={row} />
    );
  const trailing = moves.canEdit ? <LiveDirectionUpcomingTrailing row={row} moves={moves} /> : null;
  const mark = <PlannerLineMark act={act} />;
  const chips =
    call === undefined ? null : <KkLiveDesk.CallChip tone={call.tone} text={call.text} />;

  return (
    <KkNumberedList.Row
      rowKey={row.key}
      number={number}
      numberFrom={numberFrom}
      mark={mark}
      title={act.name}
      fact={fact}
      chips={chips}
      trailing={trailing}
      state={state}
      shift={drag.shift}
      dropEdge={dropEdge}
      openLabel={OPEN_LABEL}
    />
  );
};
