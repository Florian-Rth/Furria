import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC } from 'react';
import { PlannerLineMark } from '@/features/running-order/components/PlannerLineMark';
import { NO_GROUP_META } from '../live-direction-copy';
import type { AddableAct } from '../schemas';

const ADD_MARK = <KkDensePanel.Icon name="add" tone="muted" />;

interface LiveDirectionAddLineProps {
  act: AddableAct;
  disabled: boolean;
  onAdd: (act: AddableAct) => void;
}

export const LiveDirectionAddLine: FC<LiveDirectionAddLineProps> = ({ act, disabled, onAdd }) => {
  const anchor = <PlannerLineMark act={act} />;
  const meta = act.group?.name ?? NO_GROUP_META;
  const state = disabled ? 'dimmed' : 'plain';
  const add = (): void => {
    onAdd(act);
  };

  return (
    <KkDensePanel.Line
      anchor={anchor}
      title={act.name}
      meta={meta}
      state={state}
      trailing={ADD_MARK}
      accessibleLabel={act.name}
      onClick={add}
    />
  );
};
