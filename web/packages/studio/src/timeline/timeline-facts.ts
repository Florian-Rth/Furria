import type { SpotPath } from '@furria/studio/choreography-motion';
import type { OffTimelinePlacement, TimelineRange } from '@furria/studio/music-timeline';
import { offTimelinePlacementOf, stepRangeOf } from '@furria/studio/music-timeline';
import { stepNumberOf } from '@furria/studio/step-names';
import type { Studio, StudioPart, StudioStep } from '@furria/studio/studio-schemas';
import { videoForStepOf } from '@furria/studio/studio-videos';

const SAME_PLACE_METRES = 0.05;

export interface StepFacts {
  stepId: number;
  number: number;
  name: string;
  range: TimelineRange | null;
  movement: boolean;
  video: boolean;
  flag: OffTimelinePlacement | null;
}

export interface PartFacts {
  partId: number;
  index: number;
  name: string;
  range: TimelineRange | null;
  stepIds: readonly number[];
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
        (keyframe.bend !== null || !isSamePlace(before.position, keyframe.position))
      );
    }),
  );

const rangesOf = (part: StudioPart, steps: readonly StudioStep[]): TimelineRange[] =>
  steps
    .filter((step) => part.stepIds.includes(step.stepId))
    .map(stepRangeOf)
    .filter((range) => range !== null);

const partStartOf = (part: StudioPart, steps: readonly StudioStep[]): number => {
  const starts = rangesOf(part, steps).map((range) => range.start);

  return starts.length === 0 ? Number.POSITIVE_INFINITY : Math.min(...starts);
};

export const partFactsOf = (studio: Studio): PartFacts[] =>
  studio.parts
    .filter((part) => !part.adrift)
    .map((part) => ({ part, start: partStartOf(part, studio.steps) }))
    .sort((left, right) => left.start - right.start)
    .map(({ part }, index) => {
      const ranges = rangesOf(part, studio.steps);

      return {
        partId: part.partId,
        index,
        name: part.name,
        range:
          ranges.length === 0
            ? null
            : {
                start: Math.min(...ranges.map((range) => range.start)),
                end: Math.max(...ranges.map((range) => range.end)),
              },
        stepIds: part.stepIds,
      };
    });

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
      flag: offTimelinePlacementOf(step),
    };
  });
