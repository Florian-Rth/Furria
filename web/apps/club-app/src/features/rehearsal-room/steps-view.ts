import type { RehearsalModel, RehearsalStep } from '@furria/studio/rehearsal-model';
import { stepTitleOf } from '@furria/studio/timeline-step-copy';
import type { KkRehearsalStepPlace, KkRehearsalStepYouState } from '@furria/ui/KkRehearsalStep';
import {
  eightsTextOf,
  gapTextOf,
  LOOSE_PART,
  OWN_MOVES,
  stepContextOf,
  YOU_MOVE,
  YOU_STAY,
} from './rehearsal-copy';
import type { RehearsalLink } from './rehearsal-links';

export interface StepRowView {
  kind: 'step';
  key: string;
  step: RehearsalStep;
  title: string;
  meta: string;
  mark: string | null;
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

const stepRowOf = (
  step: RehearsalStep,
  ownPlace: number | null,
  link: RehearsalLink,
): StepRowView => ({
  kind: 'step',
  key: `step-${step.stepId}`,
  step,
  title: stepTitleOf(step.number, step.name),
  meta: eightsTextOf(step.eights),
  mark: ownPlace !== null && step.ownWay !== null ? OWN_MOVES : null,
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
      current.items.push(stepRowOf(entry.step, model.ownPlace, linkOf(entry.step.stepId)));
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

  const moves = step.ownWay !== null;

  return {
    step,
    title: stepTitleOf(step.number, step.name),
    context: stepContextOf(step.partName, step.eights, step.range),
    previousId: model.steps[index - 1]?.stepId ?? null,
    nextId: model.steps[index + 1]?.stepId ?? null,
    you:
      model.ownPlace === null
        ? null
        : { text: moves ? YOU_MOVE : YOU_STAY, state: moves ? 'moves' : 'stays' },
  };
};

export const stepPlacesOf = (hasVideo: boolean, chosen: StepPicture): StepPlaces => {
  if (!hasVideo) {
    return { video: 'off', stage: 'main' };
  }

  return chosen === 'video' ? { video: 'main', stage: 'inset' } : { video: 'inset', stage: 'main' };
};
