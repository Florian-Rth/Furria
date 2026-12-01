import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import { useEffect, useRef, useState } from 'react';

export const useStartAtStep = (playback: StudioPlayback, stepId: number | null): void => {
  const { player, steps } = playback;
  const [start] = useState(
    () => steps.find((step) => step.stepId === stepId)?.startSeconds ?? null,
  );
  const started = useRef(false);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    if (start !== null) {
      player.seek(start);
    }
  }, [player, start]);
};
