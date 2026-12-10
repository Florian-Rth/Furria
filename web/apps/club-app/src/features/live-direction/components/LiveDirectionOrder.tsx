import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC } from 'react';
import { NOTHING_PLACED, ORDER_HEAD } from '../live-direction-copy';
import { orderLinesOf } from '../live-direction-view';
import type { LiveDirectionLine } from '../schemas';
import { LiveDirectionOrderLine } from './LiveDirectionOrderLine';

const HEAD_ID = 'live-direction-order';
const EMPTY_ANCHOR = <KkDensePanel.Icon name="list" tone="muted" />;

interface LiveDirectionOrderProps {
  lines: readonly LiveDirectionLine[];
}

export const LiveDirectionOrder: FC<LiveDirectionOrderProps> = ({ lines }) => {
  const rows = orderLinesOf(lines).map((line) => (
    <LiveDirectionOrderLine key={line.actId} line={line} />
  ));
  const empty = (
    <KkDensePanel.Line
      anchor={EMPTY_ANCHOR}
      title={NOTHING_PLACED}
      state="dimmed"
      accessibleLabel={NOTHING_PLACED}
    />
  );
  const shown = rows.length === 0 ? empty : rows;

  return (
    <KkDensePanel material="club" labelledBy={HEAD_ID}>
      <KkDensePanel.Head id={HEAD_ID} label={ORDER_HEAD} />
      <KkDensePanel.Lines>{shown}</KkDensePanel.Lines>
    </KkDensePanel>
  );
};
