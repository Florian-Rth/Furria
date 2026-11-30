import { Stage } from '@furria/studio/Stage';
import type { FC } from 'react';
import { useWayStage } from '../hooks/use-way-stage';
import { RehearsalEditStageFrame } from './RehearsalEditStageFrame';

export const RehearsalEditWayStage: FC = () => {
  const stage = useWayStage();
  const wayLines = stage.ways.map((way) => (
    <Stage.Path key={way.key} points={way.points} kind={way.kind} />
  ));
  const handles = stage.handles.map((handle) => (
    <Stage.Handle key={handle.key} x={handle.x} y={handle.y} active={handle.active} />
  ));
  const dots = stage.dots.map((dot) => (
    <Stage.Dot
      key={dot.spotId}
      x={dot.x}
      y={dot.y}
      number={dot.number}
      kind={dot.kind}
      turn={dot.turn}
      selected={dot.selected}
    />
  ));

  return (
    <RehearsalEditStageFrame canvas={stage}>
      {wayLines}
      {dots}
      {handles}
    </RehearsalEditStageFrame>
  );
};
