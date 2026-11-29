import { stepRangeOf } from '@furria/studio/music-timeline';
import type { StepCounts } from '@furria/studio/practice-counts';
import { stepCountsOf } from '@furria/studio/practice-counts';
import { stepNumberOf } from '@furria/studio/step-names';
import type { StudioStep } from '@furria/studio/studio-schemas';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';

export interface PracticePlace {
  number: number;
  total: number;
  counts: StepCounts;
}

export const practicePlaceOf = (
  playback: StudioPlayback,
  step: StudioStep | null,
): PracticePlace | null =>
  step === null
    ? null
    : {
        number: stepNumberOf(playback.steps, step.stepId),
        total: playback.steps.length,
        counts: stepCountsOf(playback.countMarks, stepRangeOf(step)),
      };
