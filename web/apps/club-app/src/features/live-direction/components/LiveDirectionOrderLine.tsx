import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC } from 'react';
import type { OrderLineView } from '../live-direction-view';
import { orderLineStateOf } from '../live-direction-view';

const DONE_MARK = <KkDensePanel.Icon name="check" tone="muted" />;

interface LiveDirectionOrderLineProps {
  line: OrderLineView;
}

export const LiveDirectionOrderLine: FC<LiveDirectionOrderLineProps> = ({ line }) => {
  const anchor = <KkDensePanel.Number value={line.number} />;
  const aside = line.aside === null ? null : <KkDensePanel.Aside text={line.aside} />;
  const trailing = line.state === 'done' ? DONE_MARK : aside;
  const state = orderLineStateOf(line.state);
  const accessibleLabel = [String(line.number), line.title, line.meta, line.aside]
    .filter((part) => part !== null)
    .join(', ');

  return (
    <KkDensePanel.Line
      anchor={anchor}
      title={line.title}
      meta={line.meta}
      state={state}
      trailing={trailing}
      accessibleLabel={accessibleLabel}
    />
  );
};
