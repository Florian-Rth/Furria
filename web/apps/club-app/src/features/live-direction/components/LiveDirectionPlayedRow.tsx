import { KkDensePanel } from '@furria/ui/KkDensePanel';
import { KkNumberedList } from '@furria/ui/KkNumberedList';
import type { FC, ReactNode } from 'react';
import { PlannerLineMark } from '@/features/running-order/components/PlannerLineMark';
import { OPEN_LABEL } from '../live-direction-copy';
import type { LiveRowView } from '../live-direction-view';
import { LiveDirectionRowFact } from './LiveDirectionRowFact';

const DONE_MARK = <KkDensePanel.Icon name="check" tone="muted" />;

interface LiveDirectionPlayedRowProps {
  row: LiveRowView;
  trailing?: ReactNode;
}

export const LiveDirectionPlayedRow: FC<LiveDirectionPlayedRowProps> = ({
  row,
  trailing = DONE_MARK,
}) => {
  const { act } = row.line;
  const mark = <PlannerLineMark act={act} />;
  const fact = <LiveDirectionRowFact row={row} />;
  const number = String(row.index + 1);
  const state = row.state === 'onStage' ? 'selected' : 'rest';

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
