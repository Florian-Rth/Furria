import { Stage } from '@furria/studio/Stage';
import type { FC } from 'react';
import { useWalkStage } from '../hooks/use-walk-stage';
import { RehearsalEditStageFrame } from './RehearsalEditStageFrame';

export const RehearsalEditWalkStage: FC = () => {
  const stage = useWalkStage();
  const starts = stage.echoes.map((echo) => <Stage.Echo key={echo.key} x={echo.x} y={echo.y} />);
  const wayLines = stage.ways.map((way) => (
    <Stage.Path key={way.key} points={way.points} kind={way.kind} />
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
      {starts}
      {wayLines}
      {dots}
    </RehearsalEditStageFrame>
  );
};
