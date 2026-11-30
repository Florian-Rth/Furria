import type { SpotPath } from '@furria/studio/choreography-motion';
import type { Studio } from '@furria/studio/studio-schemas';
import type { PartFacts, StepFacts } from '@furria/studio/timeline-facts';
import { partFactsOf, stepFactsOf } from '@furria/studio/timeline-facts';
import { stepTitleOf } from '@furria/studio/timeline-step-copy';
import type { TimelinePart, TimelineStep } from '@furria/studio/timeline-types';

export interface TimelineRows {
  parts: TimelinePart[];
  steps: TimelineStep[];
}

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

export const timelineRowsOf = (
  studio: Studio,
  paths: readonly SpotPath[],
  currentStepId: number | null,
): TimelineRows => {
  const parts = partFactsOf(studio);

  return {
    parts: partRowsOf(parts, currentStepId),
    steps: stepRowsOf(stepFactsOf(studio, paths)),
  };
};
