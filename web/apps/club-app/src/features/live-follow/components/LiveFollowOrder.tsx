import { KkNumberedList } from '@furria/ui/KkNumberedList';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import type { FC } from 'react';
import { ORDER_EMPTY, ORDER_HEAD, ORDER_LIST_LABEL } from '../live-follow-copy';
import type { MemberLiveEvening } from '../schemas';
import { LiveFollowRow } from './LiveFollowRow';

interface LiveFollowOrderProps {
  evening: MemberLiveEvening;
}

export const LiveFollowOrder: FC<LiveFollowOrderProps> = ({ evening }) => {
  const rows = evening.lines.map((line, index) => (
    <LiveFollowRow key={line.actId} line={line} index={index} />
  ));
  const empty =
    rows.length === 0 ? <KkNumberedList.Empty>{ORDER_EMPTY}</KkNumberedList.Empty> : null;

  return (
    <KkPanelSection title={ORDER_HEAD}>
      <KkNumberedList label={ORDER_LIST_LABEL}>
        {rows}
        {empty}
      </KkNumberedList>
    </KkPanelSection>
  );
};
