import { KkNumberedList } from '@furria/ui/KkNumberedList';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import type { FC } from 'react';
import { ORDER_EMPTY, ORDER_HEAD, ORDER_LIST_LABEL } from '@/features/live/live-copy';
import type { LiveOrderRowView } from '@/features/live/live-view';
import { LiveOrderRow } from './LiveOrderRow';

interface LiveOrderProps {
  rows: readonly LiveOrderRowView[];
}

export const LiveOrder: FC<LiveOrderProps> = ({ rows }) => {
  const shown = rows.map((row) => <LiveOrderRow key={row.key} row={row} />);
  const empty =
    rows.length === 0 ? <KkNumberedList.Empty>{ORDER_EMPTY}</KkNumberedList.Empty> : null;

  return (
    <KkPanelSection title={ORDER_HEAD}>
      <KkNumberedList label={ORDER_LIST_LABEL}>
        {shown}
        {empty}
      </KkNumberedList>
    </KkPanelSection>
  );
};
