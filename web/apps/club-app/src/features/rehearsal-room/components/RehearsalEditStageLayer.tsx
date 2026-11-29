import { PracticeStageLayer } from '@furria/studio/PracticeStageLayer';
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
      <PracticeStageLayer studio={studio} playback={playback} />
    </KkRehearsalPractice.Layer>
  );
};
