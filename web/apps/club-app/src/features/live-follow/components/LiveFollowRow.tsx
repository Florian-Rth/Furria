import { KkChip } from '@furria/ui/KkChip';
import { KkDensePanel } from '@furria/ui/KkDensePanel';
import { KkNumberedList } from '@furria/ui/KkNumberedList';
import type { FC } from 'react';
import { PlannerLineMark } from '@/features/running-order/components/PlannerLineMark';
import { OWN_CHIP, ROW_LABEL } from '../live-follow-copy';
import type { MemberLiveLine } from '../schemas';
import { LiveFollowRowFact } from './LiveFollowRowFact';

const DONE_MARK = <KkDensePanel.Icon name="check" tone="muted" />;
const OWN_MARK = (
  <KkChip tone="gold" size="small">
    {OWN_CHIP}
  </KkChip>
);

interface LiveFollowRowProps {
  line: MemberLiveLine;
  index: number;
}

export const LiveFollowRow: FC<LiveFollowRowProps> = ({ line, index }) => {
  const onStage = line.state === 'onStage';
  const trailing = line.state === 'done' ? DONE_MARK : null;
  const chips = line.own ? OWN_MARK : null;
  const restState = line.own ? 'marked' : 'rest';
  const state = onStage ? 'selected' : restState;
  const number = String(index + 1);
  const mark = <PlannerLineMark act={line} />;
  const fact = <LiveFollowRowFact line={line} />;

  return (
    <KkNumberedList.Row
      rowKey={String(line.actId)}
      number={number}
      mark={mark}
      title={line.name}
      fact={fact}
      chips={chips}
      trailing={trailing}
      state={state}
      arrive={false}
      openLabel={ROW_LABEL}
    />
  );
};
