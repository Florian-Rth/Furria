import { PRACTICE_FRONT } from '@furria/studio/practice-copy';
import { Stage } from '@furria/studio/Stage';
import { StudioStageReadout } from '@furria/studio/StudioStageReadout';
import { KkStageMeasure } from '@furria/ui/KkStageMeasure';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { FORMATION_PICTURE_LABEL } from '../edit-copy';
import { useFormationStage } from '../hooks/use-formation-stage';
import { RehearsalEditStageNames } from './RehearsalEditStageNames';

export const RehearsalEditFormationStage: FC = () => {
  const { playback } = useEditor();
  const work = useFormationStage();
  const readout = <StudioStageReadout readout={work.gestures.readout} />;
  const wayLines = work.ways.map((way) => (
    <Stage.Path key={way.key} points={way.points} kind="rest" />
  ));
  const starts = work.echoes.map((echo) => <Stage.Echo key={echo.key} x={echo.x} y={echo.y} />);
  const dots = work.dots.map((dot) => (
    <Stage.Dot
      key={dot.spotId}
      x={dot.x}
      y={dot.y}
      number={dot.number}
      kind={dot.kind}
      turn={dot.turn}
      selected={dot.selected}
      lifted={dot.lifted}
    />
  ));

  return (
    <Stage
      label={FORMATION_PICTURE_LABEL}
      stage={playback.stage}
      viewpoint="dancers"
      fit="contain"
      frame={work.gestures.frame}
      frameChange="follow"
      frontLabel={PRACTICE_FRONT}
      centre
      work={work.gestures.work}
      overlay={readout}
    >
      <Stage.Grid lines={work.grid} />
      {starts}
      {wayLines}
      <KkStageMeasure measureRef={work.measureRef} />
      {dots}
      <RehearsalEditStageNames names={work.names} />
    </Stage>
  );
};
