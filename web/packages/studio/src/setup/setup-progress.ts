import type { SpotPath } from '@furria/studio/choreography-motion';
import { isStepOnTimeline } from '@furria/studio/music-timeline';
import type { StudioStep } from '@furria/studio/studio-schemas';

const BORDER_SECONDS = 0.02;

export interface TimedStep {
  stepId: number;
  name: string;
  start: number;
  end: number;
}

export const timedStepsOf = (steps: readonly StudioStep[]): TimedStep[] =>
  steps.filter(isStepOnTimeline).map((step) => ({
    stepId: step.stepId,
    name: step.name,
    start: step.startSeconds,
    end: step.endSeconds,
  }));

export interface SetupProgress {
  total: number;
  unnamed: number;
}

export type SetupOpen = 'nothing' | 'names';

const keyedWithin = (paths: readonly SpotPath[], from: number, until: number): boolean =>
  paths.some((path) =>
    path.keyframes.some((keyframe) => keyframe.seconds >= from && keyframe.seconds < until),
  );

export const hasFormationOf = (paths: readonly SpotPath[], step: TimedStep): boolean =>
  keyedWithin(paths, step.start - BORDER_SECONDS, step.end - BORDER_SECONDS);
