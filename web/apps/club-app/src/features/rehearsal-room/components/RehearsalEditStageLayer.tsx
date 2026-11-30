import { PracticeStageLayer } from '@furria/studio/PracticeStageLayer';
import { WHOLE_STAGE_FRAME } from '@furria/studio/stage-framing';
import type { KkRehearsalPracticeLayerPlace } from '@furria/ui/KkRehearsalPractice';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { useEditor } from '../edit-context';

interface RehearsalEditStageLayerProps {
  place: KkRehearsalPracticeLayerPlace;
}

export const RehearsalEditStageLayer: FC<RehearsalEditStageLayerProps> = ({ place }) => {
  const { studio, playback } = useEditor();

  return (
    <KkRehearsalPractice.Layer place={place}>
      <PracticeStageLayer studio={studio} playback={playback} frame={WHOLE_STAGE_FRAME} />
    </KkRehearsalPractice.Layer>
  );
};
