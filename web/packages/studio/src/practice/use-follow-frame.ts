import { stepRangeOf } from '@furria/studio/music-timeline';
import { stageFrameOf } from '@furria/studio/practice-stage-frame';
import { shownStepOf } from '@furria/studio/practice-stepping';
import type { StageFrame } from '@furria/studio/stage-framing';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';

export const useFollowFrame = (playback: StudioPlayback): StageFrame => {
  const { stage, paths, player, countMarks, steps } = playback;
  const stepId = usePlaybackSelection(
    player,
    (seconds) => shownStepOf(steps, seconds)?.stepId ?? null,
  );
  const step = steps.find((candidate) => candidate.stepId === stepId) ?? null;

  return stageFrameOf(paths, countMarks, step === null ? null : stepRangeOf(step), stage);
};
