import type { FormationDot } from '@furria/studio/rehearsal-formation';
import { isSamePlace } from '@furria/studio/rehearsal-formation';
import type { RehearsalModel } from '@furria/studio/rehearsal-model';
import type { StudioStage } from '@furria/studio/studio-schemas';
import type { KkChipTone } from '@furria/ui/KkChip';
import type { MyAct, MyActEvening, MyActTraining } from '@/features/acts/schemas';
import type { CatalogueAct } from '@/features/running-order/schemas';
import {
  ADD_MUSIC_LABEL,
  answerLabelOf,
  clockTimeOf,
  landingMetaOf,
  NO_MUSIC_HINT,
  OWED_ANSWER,
  PRACTICE_LABEL,
  resumeTextOf,
  runningNumberOf,
  seasonTitleOf,
  spotTextOf,
  stepsFactOf,
  TRAINING_EYEBROW,
  weekdayDateOf,
} from './rehearsal-copy';
import type { RehearsalLink } from './rehearsal-links';

const CALENDAR_ENTRY_PATH = '/calendar/$calendarEntryId';
const EVENT_PATH = '/events/$eventId';

export interface LandingChipView {
  label: string;
  tone: KkChipTone;
}

export interface LandingTileView {
  key: string;
  eyebrow: string;
  value: string;
  foot: string | null;
  chip: LandingChipView | null;
  link: RehearsalLink;
}

export type LandingGoView =
  | {
      kind: 'link';
      icon: 'play' | 'upload';
      label: string;
      hint: string | null;
      link: RehearsalLink;
    }
  | { kind: 'off'; label: string; hint: string };

export interface LandingFrame {
  dots: readonly FormationDot[];
  stepId: number | null;
}

export interface LandingStageView {
  stage: StudioStage;
  frames: readonly LandingFrame[];
  ownPlace: number | null;
  practisable: boolean;
}

export interface LandingStepsView {
  fact: string;
  link: RehearsalLink;
}

export interface LandingView {
  title: string;
  meta: string;
  spot: string | null;
  stage: LandingStageView | null;
  go: LandingGoView | null;
  tiles: readonly LandingTileView[];
  steps: LandingStepsView | null;
}

export interface LandingLinks {
  practice: RehearsalLink;
  editor: RehearsalLink;
  steps: RehearsalLink;
}

export interface LandingInput {
  act: CatalogueAct;
  editable: boolean;
  model: RehearsalModel | null;
  myAct: MyAct | null;
  rememberedStepId: number | null;
  links: LandingLinks;
}

const sameFormation = (left: readonly FormationDot[], right: readonly FormationDot[]): boolean =>
  left.length === right.length &&
  left.every((dot) => {
    const other = right.find((candidate) => candidate.spotId === dot.spotId);

    return other !== undefined && isSamePlace(dot, other);
  });

const framesOf = (model: RehearsalModel): LandingFrame[] => {
  const first = model.steps[0];
  const all: LandingFrame[] = [
    { dots: model.opening, stepId: first?.stepId ?? null },
    ...model.steps.map((step) => ({ dots: step.dots, stepId: step.stepId })),
  ];

  return all.filter(
    (frame, index) =>
      frame.dots.length > 0 &&
      (index === 0 || !sameFormation(frame.dots, all[index - 1]?.dots ?? [])),
  );
};

const answerChipOf = (training: MyActTraining): LandingChipView => {
  const answer = training.viewerAnswer;

  if (answer === null) {
    return { label: OWED_ANSWER, tone: 'gold' };
  }

  return { label: answerLabelOf(answer), tone: answer === 'yes' ? 'green' : 'neutral' };
};

const trainingTileOf = (training: MyActTraining): LandingTileView => ({
  key: 'training',
  eyebrow: TRAINING_EYEBROW,
  value: weekdayDateOf(training.startsAt),
  foot: clockTimeOf(training.startsAt),
  chip: answerChipOf(training),
  link: {
    to: CALENDAR_ENTRY_PATH,
    params: { calendarEntryId: String(training.calendarEntryId) },
    search: {},
  },
});

const eveningTileOf = (evening: MyActEvening): LandingTileView => ({
  key: 'evening',
  eyebrow: evening.title,
  value: weekdayDateOf(evening.startsAt),
  foot: null,
  chip:
    evening.position === null
      ? null
      : { label: runningNumberOf(evening.position), tone: 'neutral' },
  link: { to: EVENT_PATH, params: { eventId: String(evening.eventId) }, search: {} },
});

const goOf = (input: LandingInput, model: RehearsalModel): LandingGoView => {
  if (model.practisable) {
    const remembered = model.steps.find((step) => step.stepId === input.rememberedStepId);

    return {
      kind: 'link',
      icon: 'play',
      label: PRACTICE_LABEL,
      hint: remembered === undefined ? null : resumeTextOf(remembered.number),
      link: input.links.practice,
    };
  }

  return input.editable
    ? { kind: 'link', icon: 'upload', label: ADD_MUSIC_LABEL, hint: null, link: input.links.editor }
    : { kind: 'off', label: PRACTICE_LABEL, hint: NO_MUSIC_HINT };
};

const tilesOf = (myAct: MyAct | null, open: boolean): LandingTileView[] => {
  const training = open ? (myAct?.nextTraining ?? null) : null;
  const evening = myAct?.nextEvening ?? null;

  return [
    training === null ? null : trainingTileOf(training),
    evening === null ? null : eveningTileOf(evening),
  ].filter((tile) => tile !== null);
};

export const landingViewOf = (input: LandingInput): LandingView => {
  const { act, model } = input;
  const place = model?.ownPlace ?? null;

  return {
    title:
      act.closed && act.sessionYear !== null ? seasonTitleOf(act.name, act.sessionYear) : act.name,
    meta: landingMetaOf(
      act.cast.length,
      model?.steps.length ?? 0,
      model?.danceEnd ?? null,
      model?.practisable === true,
    ),
    spot: place === null ? null : spotTextOf(place),
    stage:
      model === null
        ? null
        : {
            stage: model.stage,
            frames: framesOf(model),
            ownPlace: model.ownPlace,
            practisable: model.practisable,
          },
    go: model === null ? null : goOf(input, model),
    tiles: tilesOf(input.myAct, !act.closed),
    steps:
      model === null
        ? null
        : { fact: stepsFactOf(model.steps.length, model.videoCount), link: input.links.steps },
  };
};
