import type { SpotPath } from '@furria/studio/choreography-motion';
import { stepRangeOf } from '@furria/studio/music-timeline';
import { stepWalksOf } from '@furria/studio/step-walks';
import type { Studio } from '@furria/studio/studio-schemas';
import type { StepFacts } from '@furria/studio/timeline-facts';
import { stepFactsOf } from '@furria/studio/timeline-facts';
import { stepTitleOf } from '@furria/studio/timeline-step-copy';
import type { TimelineStep, TimelineWalk } from '@furria/studio/timeline-types';

export interface TimelineRows {
  steps: TimelineStep[];
  walks: TimelineWalk[];
}

const END_WALK_KEY = 'end';

export const walkKeyOf = (stepId: number | null): string =>
  stepId === null ? END_WALK_KEY : String(stepId);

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

export const timelineRowsOf = (studio: Studio, paths: readonly SpotPath[]): TimelineRows => ({
  steps: stepRowsOf(stepFactsOf(studio, paths)),
  walks: walkRowsOf(studio, paths),
});
