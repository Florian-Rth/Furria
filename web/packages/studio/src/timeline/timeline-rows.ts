import type { SpotPath } from '@furria/studio/choreography-motion';
import type { Studio } from '@furria/studio/studio-schemas';
import type { PartFacts, StepFacts } from '@furria/studio/timeline-facts';
import { partFactsOf, stepFactsOf } from '@furria/studio/timeline-facts';
import {
  glyphsLabelOf,
  partHintOf,
  rangeTextOf,
  stepTitleOf,
} from '@furria/studio/timeline-step-copy';
import type { TimelinePart, TimelineStep } from '@furria/studio/timeline-types';

export interface TimelineRows {
  parts: TimelinePart[];
  steps: TimelineStep[];
}

const stepRowLabelOf = (step: StepFacts): string =>
  [
    `${step.number}. ${stepTitleOf(step.number, step.name)}`,
    rangeTextOf(step.range),
    glyphsLabelOf(step.movement, step.video, step.flag),
  ]
    .filter((piece) => piece !== '')
    .join(', ');

const partRowsOf = (
  parts: readonly PartFacts[],
  currentStepId: number | null,
  selectedPartId: number | null,
): TimelinePart[] =>
  parts.map((part) => ({
    key: part.partId,
    label: part.name,
    hint: partHintOf(part.name),
    range: part.range,
    shade: part.index,
    current: currentStepId !== null && part.stepIds.includes(currentStepId),
    selected: part.partId === selectedPartId,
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
            label: stepRowLabelOf(step),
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
  selectedPartId: number | null = null,
): TimelineRows => {
  const parts = partFactsOf(studio);

  return {
    parts: partRowsOf(parts, currentStepId, selectedPartId),
    steps: stepRowsOf(stepFactsOf(studio, paths)),
  };
};
