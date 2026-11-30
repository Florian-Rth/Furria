import type { SpotPath } from '@furria/studio/choreography-motion';
import { stepRangeOf } from '@furria/studio/music-timeline';
import { stepWalksOf } from '@furria/studio/step-walks';
import type { Studio } from '@furria/studio/studio-schemas';
import type { PartFacts, StepFacts } from '@furria/studio/timeline-facts';
import { partFactsOf, stepFactsOf } from '@furria/studio/timeline-facts';
import { stepTitleOf } from '@furria/studio/timeline-step-copy';
import type { TimelinePart, TimelineStep, TimelineWalk } from '@furria/studio/timeline-types';

export interface TimelineRows {
  parts: TimelinePart[];
  steps: TimelineStep[];
  walks: TimelineWalk[];
}

const END_WALK_KEY = 'end';

export const walkKeyOf = (stepId: number | null): string =>
  stepId === null ? END_WALK_KEY : String(stepId);

const partRowsOf = (parts: readonly PartFacts[], currentStepId: number | null): TimelinePart[] =>
  parts.map((part) => ({
    key: part.partId,
    label: part.name,
    range: part.range,
    shade: part.index,
    current: currentStepId !== null && part.stepIds.includes(currentStepId),
  }));

const stepRowsOf = (steps: readonly StepFacts[]): TimelineStep[] =>
  steps.flatMap((step) =>
    step.range === null
      ? []
      : [
          {
            key: step.stepId,
            number: step.number,
            name: stepTitleOf(step.number, step.name),
            range: step.range,
            movement: step.movement,
            video: step.video,
          },
        ],
  );

const walkRowsOf = (studio: Studio, paths: readonly SpotPath[]): TimelineWalk[] =>
  stepWalksOf(
    paths,
    studio.steps.flatMap((step) => {
      const range = stepRangeOf(step);

      return range === null ? [] : [{ stepId: step.stepId, range }];
    }),
  ).map((walk) => ({
    key: walkKeyOf(walk.stepId),
    stepId: walk.stepId,
    range: walk.window,
  }));

export const timelineRowsOf = (
  studio: Studio,
  paths: readonly SpotPath[],
  currentStepId: number | null,
): TimelineRows => {
  const parts = partFactsOf(studio);

  return {
    parts: partRowsOf(parts, currentStepId),
    steps: stepRowsOf(stepFactsOf(studio, paths)),
    walks: walkRowsOf(studio, paths),
  };
};
