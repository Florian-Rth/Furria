import { Stage } from '@furria/studio/Stage';
import type { FC } from 'react';
import { useFormationStage } from '../hooks/use-formation-stage';
import { RehearsalEditStageFrame } from './RehearsalEditStageFrame';

export const RehearsalEditFormationStage: FC = () => {
  const stage = useFormationStage();
  const wayLines = stage.ways.map((way) => (
    <Stage.Path key={way.key} points={way.points} kind="rest" />
  ));
  const starts = stage.echoes.map((echo) => <Stage.Echo key={echo.key} x={echo.x} y={echo.y} />);
  const dots = stage.dots.map((dot) => (
    <Stage.Dot
      key={dot.spotId}
      x={dot.x}
      y={dot.y}
      number={dot.number}
      kind={dot.kind}
      turn={dot.turn}
      selected={dot.selected}
      lifted={dot.lifted}
      dimmed={dot.dimmed}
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
