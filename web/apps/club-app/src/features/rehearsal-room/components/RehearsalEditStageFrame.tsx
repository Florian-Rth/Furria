import { PRACTICE_FRONT } from '@furria/studio/practice-copy';
import { Stage } from '@furria/studio/Stage';
import { StudioStageReadout } from '@furria/studio/StudioStageReadout';
import { KkStageMeasure } from '@furria/ui/KkStageMeasure';
import type { FC, PropsWithChildren } from 'react';
import { useEditor } from '../edit-context';
import type { EditStageCanvas } from '../hooks/use-edit-stage-names';
import { RehearsalEditStageNames } from './RehearsalEditStageNames';

interface RehearsalEditStageFrameProps extends PropsWithChildren {
  canvas: EditStageCanvas;
}

export const RehearsalEditStageFrame: FC<RehearsalEditStageFrameProps> = ({ canvas, children }) => {
  const { playback } = useEditor();
  const { gestures } = canvas;
  const readout = <StudioStageReadout readout={gestures.readout} />;

  return (
    <Stage
      stage={playback.stage}
      viewpoint="dancers"
      fit="contain"
      frame={gestures.frame}
      frameChange="follow"
      frontLabel={PRACTICE_FRONT}
      centre
      work={gestures.work}
      overlay={readout}
    >
      <Stage.Grid lines={canvas.grid} />
      <KkStageMeasure measureRef={canvas.measureRef} />
      {children}
      <RehearsalEditStageNames names={canvas.names} />
    </Stage>
  );
};
