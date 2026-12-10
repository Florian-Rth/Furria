import type { FormationDot } from '@furria/studio/rehearsal-formation';
import { isSamePlace } from '@furria/studio/rehearsal-formation';
import type { RehearsalModel } from '@furria/studio/rehearsal-model';
import { stageOrDefault } from '@furria/studio/stage-view';
import type { StudioStage } from '@furria/studio/studio-schemas';
import type { KkChipTone } from '@furria/ui/KkChip';
import type { MyAct, MyActEvening, MyActTraining } from '@/features/acts/schemas';
import type { CatalogueAct } from '@/features/running-order/schemas';
import { ENTRY_LOOK_LABELS } from '@/lib/calendar-copy';
import {
  ADD_MUSIC_LABEL,
  APPEARANCE_EYEBROW,
  answerLabelOf,
  clockTimeOf,
  GROUP_ONLY_HINT,
  NO_MUSIC_HINT,
  NO_PLACE,
  NO_STEPS_FACT,
  NO_TRAINING_DATE,
  NOT_IN_RUNNING_ORDER,
  OPEN_DATE,
  OWED_ANSWER,
  PAST_DATE,
  PRACTICE_LABEL,
  resumeTextOf,
  runningNumberOf,
  SEASON_ENDED,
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

export type LandingTileView =
  | {
      kind: 'date';
      key: string;
      eyebrow: string;
      value: string;
      foot: string | null;
      chip: LandingChipView | null;
      link: RehearsalLink;
    }
  | { kind: 'none'; key: string; eyebrow: string; value: string; foot: string };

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
  place: LandingChipView;
}

export type LandingStepsView =
  | { kind: 'link'; fact: string; link: RehearsalLink }
  | { kind: 'none'; fact: string };

export interface LandingView {
  title: string;
  stage: LandingStageView;
  go: LandingGoView;
  tiles: readonly LandingTileView[];
  steps: LandingStepsView;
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

const framesOf = (model: RehearsalModel | null): LandingFrame[] => {
  if (model === null) {
    return [];
  }

  const all: LandingFrame[] = [
    ...model.steps.map((step) => ({ dots: step.dots, stepId: step.stepId })),
    { dots: model.end, stepId: null },
  ];

  return all.filter(
    (frame, index) =>
      frame.dots.length > 0 &&
      (index === 0 || !sameFormation(frame.dots, all[index - 1]?.dots ?? [])),
  );
};

const placeOf = (ownPlace: number | null): LandingChipView =>
  ownPlace === null
    ? { label: NO_PLACE, tone: 'neutral' }
    : { label: spotTextOf(ownPlace), tone: 'gold' };

const stageOf = (model: RehearsalModel | null): LandingStageView => {
  const ownPlace = model?.ownPlace ?? null;

  return {
    stage: model?.stage ?? stageOrDefault(null),
    frames: framesOf(model),
    ownPlace,
    place: placeOf(ownPlace),
  };
};

const answerChipOf = (training: MyActTraining): LandingChipView => {
  const answer = training.viewerAnswer;

  if (answer === null) {
    return { label: OWED_ANSWER, tone: 'gold' };
  }

  return { label: answerLabelOf(answer), tone: answer === 'yes' ? 'green' : 'neutral' };
};

const trainingTileOf = (training: MyActTraining): LandingTileView => ({
  kind: 'date',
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
  kind: 'date',
  key: 'evening',
  eyebrow: evening.isDressRehearsal ? ENTRY_LOOK_LABELS.dressRehearsal : APPEARANCE_EYEBROW,
  value: weekdayDateOf(evening.startsAt),
  foot: evening.title,
  chip:
    evening.position === null
      ? null
      : { label: runningNumberOf(evening.position), tone: 'neutral' },
  link: { to: EVENT_PATH, params: { eventId: String(evening.eventId) }, search: {} },
});

interface NoDate {
  key: string;
  eyebrow: string;
  foot: string;
}

const NO_TRAINING: NoDate = { key: 'training', eyebrow: TRAINING_EYEBROW, foot: NO_TRAINING_DATE };
const NO_EVENING: NoDate = {
  key: 'evening',
  eyebrow: APPEARANCE_EYEBROW,
  foot: NOT_IN_RUNNING_ORDER,
};

const noDateTileOf = (noDate: NoDate, closed: boolean): LandingTileView => ({
  kind: 'none',
  key: noDate.key,
  eyebrow: noDate.eyebrow,
  value: closed ? PAST_DATE : OPEN_DATE,
  foot: closed ? SEASON_ENDED : noDate.foot,
});

const goOf = (input: LandingInput): LandingGoView => {
  const { model } = input;

  if (model === null) {
    return { kind: 'off', label: PRACTICE_LABEL, hint: GROUP_ONLY_HINT };
  }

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

const tilesOf = (myAct: MyAct | null, closed: boolean): LandingTileView[] => {
  const training = closed ? null : (myAct?.nextTraining ?? null);
  const evening = myAct?.nextEvening ?? null;

  return [
    training === null ? noDateTileOf(NO_TRAINING, closed) : trainingTileOf(training),
    evening === null ? noDateTileOf(NO_EVENING, closed) : eveningTileOf(evening),
  ];
};

const stepsOf = (model: RehearsalModel | null, link: RehearsalLink): LandingStepsView =>
  model === null || model.steps.length === 0
    ? { kind: 'none', fact: NO_STEPS_FACT }
    : { kind: 'link', fact: stepsFactOf(model.steps.length, model.videoCount), link };

export const landingViewOf = (input: LandingInput): LandingView => {
  const { act, model } = input;

  return {
    title:
      act.closed && act.sessionYear !== null ? seasonTitleOf(act.name, act.sessionYear) : act.name,
    stage: stageOf(model),
    go: goOf(input),
    tiles: tilesOf(input.myAct, act.closed),
    steps: stepsOf(model, input.links.steps),
  };
};
