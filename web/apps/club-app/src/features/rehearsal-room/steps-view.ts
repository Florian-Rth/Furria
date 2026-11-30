import type { CountMark } from '@furria/studio/music-timeline';
import type { FormationWay } from '@furria/studio/rehearsal-formation';
import type { RehearsalExit, RehearsalModel, RehearsalStep } from '@furria/studio/rehearsal-model';
import { stepTitleOf } from '@furria/studio/timeline-step-copy';
import type { KkRehearsalStepPlace, KkRehearsalStepYouState } from '@furria/ui/KkRehearsalStep';
import {
  eightsTextOf,
  gapTextOf,
  LOOSE_PART,
  OWN_MOVES,
  OWN_SWITCHES,
  stepContextOf,
  YOU_STAY,
  youSwitchTextOf,
  youWalkTextOf,
} from './rehearsal-copy';
import type { RehearsalLink } from './rehearsal-links';
import { walkSpanOf } from './walk-span';

export interface StepRowView {
  kind: 'step';
  key: string;
  step: RehearsalStep;
  title: string;
  meta: string;
  mark: string | null;
  way: FormationWay | null;
  link: RehearsalLink;
}

export type StepsItemView = StepRowView | { kind: 'gap'; key: string; text: string };

export interface StepsSectionView {
  key: string;
  title: string | null;
  items: StepsItemView[];
}

export interface StepYouView {
  text: string;
  state: KkRehearsalStepYouState;
}

export interface StepSheetView {
  step: RehearsalStep;
  title: string;
  context: string;
  way: FormationWay | null;
  previousId: number | null;
  nextId: number | null;
  you: StepYouView | null;
}

export type StepPicture = 'video' | 'stage';

export interface StepPlaces {
  video: KkRehearsalStepPlace;
  stage: KkRehearsalStepPlace;
}

const OPENING_KEY = 'opening';

const partTitleOf = (name: string | null): string =>
  name === null || name.trim() === '' ? LOOSE_PART : name;

const exitWayOf = (exit: RehearsalExit | null): FormationWay | null => {
  if (exit === null) {
    return null;
  }

  switch (exit.kind) {
    case 'walks':
      return { points: exit.way, kind: 'way' };
    case 'switches':
      return { points: exit.way, kind: 'ghost' };
    case 'stays':
      return null;
  }
};

const EXIT_MARKS: Record<RehearsalExit['kind'], string | null> = {
  walks: OWN_MOVES,
  switches: OWN_SWITCHES,
  stays: null,
};

const youOf = (step: RehearsalStep, marks: readonly CountMark[]): StepYouView | null => {
  const exit = step.ownExit;
  if (exit === null) {
    return null;
  }

  switch (exit.kind) {
    case 'walks':
      return {
        text: youWalkTextOf(walkSpanOf(exit.window, step.next.at, marks), step.next.number),
        state: 'moves',
      };
    case 'switches':
      return { text: youSwitchTextOf(step.next.number), state: 'moves' };
    case 'stays':
      return { text: YOU_STAY, state: 'stays' };
  }
};

const stepRowOf = (step: RehearsalStep, link: RehearsalLink): StepRowView => ({
  kind: 'step',
  key: `step-${step.stepId}`,
  step,
  title: stepTitleOf(step.number, step.name),
  meta: eightsTextOf(step.eights),
  mark: step.ownExit === null ? null : EXIT_MARKS[step.ownExit.kind],
  way: exitWayOf(step.ownExit),
  link,
});

export const stepsSectionsOf = (
  model: RehearsalModel,
  linkOf: (stepId: number) => RehearsalLink,
): StepsSectionView[] => {
  const sections: StepsSectionView[] = [];
  let current: StepsSectionView = { key: OPENING_KEY, title: null, items: [] };

  for (const entry of model.entries) {
    if (entry.kind === 'part') {
      sections.push(current);
      current = {
        key: `part-${entry.partId ?? 'loose'}-${sections.length}`,
        title: partTitleOf(entry.name),
        items: [],
      };
    } else if (entry.kind === 'gap') {
      current.items.push({
        kind: 'gap',
        key: `gap-${entry.range.start}`,
        text: gapTextOf(entry.range),
      });
    } else {
      current.items.push(stepRowOf(entry.step, linkOf(entry.step.stepId)));
    }
  }
  sections.push(current);

  return sections.filter((section) => section.items.length > 0);
};

export const stepSheetOf = (model: RehearsalModel, stepId: number | null): StepSheetView | null => {
  const index = model.steps.findIndex((step) => step.stepId === stepId);
  const step = model.steps[index];

  if (step === undefined) {
    return null;
  }

  return {
    step,
    title: stepTitleOf(step.number, step.name),
    context: stepContextOf(step.partName, step.eights, step.range),
    way: exitWayOf(step.ownExit),
    previousId: model.steps[index - 1]?.stepId ?? null,
    nextId: model.steps[index + 1]?.stepId ?? null,
    you: youOf(step, model.countMarks),
  };
};

export const stepPlacesOf = (hasVideo: boolean, chosen: StepPicture): StepPlaces => {
  if (!hasVideo) {
    return { video: 'off', stage: 'main' };
  }

  return chosen === 'video' ? { video: 'main', stage: 'inset' } : { video: 'inset', stage: 'main' };
};
