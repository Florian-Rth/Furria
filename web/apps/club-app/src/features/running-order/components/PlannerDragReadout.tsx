import type { FC } from 'react';
import { usePlanner } from '../planner-context';
import { PlannerDragReadoutView } from './PlannerDragReadoutView';

export const PlannerDragReadout: FC = () => {
  const { readout } = usePlanner().drag;

  return readout === null ? null : <PlannerDragReadoutView readout={readout} />;
};
