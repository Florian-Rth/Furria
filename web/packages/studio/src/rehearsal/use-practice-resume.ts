import { useStartAtStep } from '@furria/studio/use-start-at-step';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { useEffect, useRef } from 'react';

export const usePracticeResume = (
  playback: StudioPlayback,
  stepId: number | null,
  resumeStepId: number | null,
  remember: (stepId: number) => void,
): void => {
  const playing = playback.state.playing;
  const remembered = useRef(resumeStepId);
  useStartAtStep(playback, resumeStepId);

  useEffect(() => {
    if (!playing || stepId === null || stepId === remembered.current) {
      return;
    }
    remembered.current = stepId;
    remember(stepId);
  }, [playing, stepId, remember]);
};
