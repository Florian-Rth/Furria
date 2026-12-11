import { KkLiveDesk } from '@furria/ui/KkLiveDesk';
import type { FC } from 'react';
import type { DeskWaitingRowView } from '../live-desk-view';
import { WAITING_HEAD, WAITING_NONE } from '../live-direction-copy';

const NONE = <KkLiveDesk.Row icon="send" title={WAITING_NONE} state="dimmed" />;

interface LiveDirectionWaitingProps {
  waiting: readonly DeskWaitingRowView[];
}

export const LiveDirectionWaiting: FC<LiveDirectionWaitingProps> = ({ waiting }) => {
  const rows = waiting.map((line) => (
    <KkLiveDesk.Row key={line.key} icon="send" title={line.title} meta={line.meta} />
  ));
  const shown = rows.length === 0 ? NONE : rows;

  return (
    <KkLiveDesk.Panel label={WAITING_HEAD}>
      <KkLiveDesk.Rows>{shown}</KkLiveDesk.Rows>
    </KkLiveDesk.Panel>
  );
};
