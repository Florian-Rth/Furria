import { PRACTICE_FRONT } from '@furria/studio/practice-copy';
import { Stage } from '@furria/studio/Stage';
import { KkStageMeasure } from '@furria/ui/KkStageMeasure';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { WAY_PICTURE_LABEL } from '../edit-copy';
import { useWayStage } from '../hooks/use-way-stage';
import { RehearsalEditStageNames } from './RehearsalEditStageNames';

export const RehearsalEditWayStage: FC = () => {
  const { playback } = useEditor();
  const work = useWayStage();
  const wayLines = work.ways.map((way) => (
    <Stage.Path key={way.key} points={way.points} kind={way.kind} />
  ));
  const handles = work.handles.map((handle) => (
    <Stage.Handle key={handle.key} x={handle.x} y={handle.y} active={handle.active} />
  ));
  const dots = work.dots.map((dot) => (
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
    <Stage
      label={WAY_PICTURE_LABEL}
      stage={playback.stage}
      viewpoint="dancers"
      fit="contain"
      frame={work.gestures.frame}
      frameChange="follow"
      frontLabel={PRACTICE_FRONT}
      centre
      work={work.gestures.work}
    >
      <Stage.Grid lines={work.grid} />
      {wayLines}
      <KkStageMeasure measureRef={work.measureRef} />
      {dots}
      {handles}
      <RehearsalEditStageNames names={work.names} />
    </Stage>
  );
};
