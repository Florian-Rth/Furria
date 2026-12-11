import { KkDensePanel } from '@furria/ui/KkDensePanel';
import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import { KkNumberedList } from '@furria/ui/KkNumberedList';
import type { FC } from 'react';
import { PlannerLineMark } from '@/features/running-order/components/PlannerLineMark';
import { NOW_TAG, OPEN_LABEL } from '../live-direction-copy';
import type { LiveRowView } from '../live-direction-view';
import { LiveDirectionRowFact } from './LiveDirectionRowFact';

const DONE_MARK = <KkDensePanel.Icon name="check" tone="muted" />;
const NOW_MARK = <KkLiveDesk.NowTag label={NOW_TAG} />;

interface LiveDirectionPlayedRowProps {
  row: LiveRowView;
}

export const LiveDirectionPlayedRow: FC<LiveDirectionPlayedRowProps> = ({ row }) => {
  const { act } = row.line;
  const onStage = row.state === 'onStage';
  const trailing = onStage ? NOW_MARK : DONE_MARK;
  const mark = <PlannerLineMark act={act} />;
  const fact = <LiveDirectionRowFact row={row} />;
  const number = String(row.index + 1);
  const state = onStage ? 'selected' : 'rest';

  return (
    <KkNumberedList.Row
      rowKey={row.key}
      number={number}
      mark={mark}
      title={act.name}
      fact={fact}
      trailing={trailing}
      state={state}
      openLabel={OPEN_LABEL}
    />
  );
};
