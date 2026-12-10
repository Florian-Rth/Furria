import { KkDensePanel } from '@furria/ui/KkDensePanel';
import { KkNumberedList } from '@furria/ui/KkNumberedList';
import type { FC } from 'react';
import { ORDER_ROW_LABEL } from '@/features/live/live-copy';
import type { LiveOrderRowView } from '@/features/live/live-view';
import { LiveOrderRowFact } from './LiveOrderRowFact';

const DONE_MARK = <KkDensePanel.Icon name="check" tone="muted" />;

interface LiveOrderRowProps {
  row: LiveOrderRowView;
}

export const LiveOrderRow: FC<LiveOrderRowProps> = ({ row }) => {
  const trailing = row.state === 'done' ? DONE_MARK : null;
  const state = row.state === 'onStage' ? 'selected' : 'rest';
  const fact = <LiveOrderRowFact fact={row.fact} meta={row.meta} />;

  return (
    <KkNumberedList.Row
      rowKey={row.key}
      number={String(row.number)}
      mark={null}
      title={row.name}
      fact={fact}
      trailing={trailing}
      state={state}
      arrive={false}
      openLabel={ORDER_ROW_LABEL}
    />
  );
};
