import type { SpotPath } from '@furria/studio/choreography-motion';
import { SWITCH_EASING } from '@furria/studio/choreography-motion';
import type { TimelineRange } from '@furria/studio/music-timeline';
import { stepRangeOf } from '@furria/studio/music-timeline';
import { stepNumberOf } from '@furria/studio/step-names';
import type { Studio, StudioStep } from '@furria/studio/studio-schemas';
import { videoForStepOf } from '@furria/studio/studio-videos';

const SAME_PLACE_METRES = 0.05;

export interface StepFacts {
  stepId: number;
  number: number;
  name: string;
  range: TimelineRange | null;
  movement: boolean;
  video: boolean;
}

interface StagePlace {
  rightMetres: number;
  backMetres: number;
}

const isSamePlace = (left: StagePlace, right: StagePlace): boolean =>
  Math.abs(left.rightMetres - right.rightMetres) < SAME_PLACE_METRES &&
  Math.abs(left.backMetres - right.backMetres) < SAME_PLACE_METRES;

const movesWithin = (paths: readonly SpotPath[], range: TimelineRange): boolean =>
  paths.some((path) =>
    path.keyframes.some((keyframe, index) => {
      const before = path.keyframes[index - 1];

      return (
        before !== undefined &&
        keyframe.seconds > range.start &&
        before.seconds < range.end &&
        keyframe.easing !== SWITCH_EASING &&
        (keyframe.bend !== null || !isSamePlace(before.position, keyframe.position))
      );
    }),
  );

const stepOrder = (left: StudioStep, right: StudioStep): number =>
  (stepRangeOf(left)?.start ?? Number.POSITIVE_INFINITY) -
  (stepRangeOf(right)?.start ?? Number.POSITIVE_INFINITY);

export const stepFactsOf = (studio: Studio, paths: readonly SpotPath[]): StepFacts[] =>
  studio.steps.toSorted(stepOrder).map((step) => {
    const range = stepRangeOf(step);

    return {
      stepId: step.stepId,
      number: stepNumberOf(studio.steps, step.stepId),
      name: step.name,
      range,
      movement: range !== null && movesWithin(paths, range),
      video: range !== null && videoForStepOf(studio.videos, range) !== null,
    };
  });
