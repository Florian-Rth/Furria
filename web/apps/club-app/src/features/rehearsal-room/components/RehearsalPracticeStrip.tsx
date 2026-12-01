import { StudioTimeline } from '@furria/studio/StudioTimeline';
import type { Practice } from '@furria/studio/use-practice';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import type { ActStudio } from '@/features/acts/schemas';
import { usePracticeStrip } from '../hooks/use-practice-strip';
import { STRIP_LABEL } from '../practice-copy';

interface RehearsalPracticeStripProps {
  studio: ActStudio;
  playback: StudioPlayback;
  practice: Practice;
}

export const RehearsalPracticeStrip: FC<RehearsalPracticeStripProps> = ({
  studio,
  playback,
  practice,
}) => {
  const { rows, centre } = usePracticeStrip(studio, playback, practice);
  const wave = { segments: playback.segments, peaks: playback.peaksByItem };
  const steps = {
    steps: rows.steps,
    activeKey: practice.step?.stepId ?? null,
    walks: rows.walks,
  };

  return (
    <KkRehearsalPractice.Strip>
      <StudioTimeline
        label={STRIP_LABEL}
        density="strip"
        length={playback.length}
        centre={centre}
        wave={wave}
        steps={steps}
      />
    </KkRehearsalPractice.Strip>
  );
};
