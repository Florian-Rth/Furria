import type { Draft } from 'immer';
import { nearBorder, STEP_BORDER_TOLERANCE_SECONDS } from '../models/step-borders';
import type { Keyframe, StudioPerson } from '../models/studio-schemas';
import type { TimedStep } from './document-projection';
import { timelineStepsOf } from './document-projection';
import { sameValue } from './same-value';
import { swappedTracksOf } from './step-swap';
import type { SongSettings, StudioDocument } from './studio-document';
import { idsOf, itemOf, stepBetween } from './studio-document';

export type StepBorderSide = 'start' | 'end';

export interface StepSpanAdd {
  stepId: number;
  startSeconds: number;
  endSeconds: number;
}

export type StudioChange =
  | { kind: 'songOrder'; songIds: readonly number[] }
  | ({ kind: 'songSettings'; songId: number } & SongSettings)
  | {
      kind: 'stepMark';
      stepId: number;
      openingStepId: number;
      atSeconds: number;
      lengthSeconds: number;
    }
  | { kind: 'stepMove'; stepId: number; atSeconds: number }
  | { kind: 'stepsAdd'; steps: readonly StepSpanAdd[] }
  | { kind: 'stepEnd'; stepId: number; atSeconds: number }
  | { kind: 'stepSplit'; stepId: number; newStepId: number; atSeconds: number }
  | { kind: 'stepMerge'; stepId: number }
  | { kind: 'stepCheck'; stepId: number; border: StepBorderSide }
  | { kind: 'stepName'; stepId: number; name: string }
  | { kind: 'stepRemove'; stepId: number }
  | { kind: 'stepDelete'; stepId: number }
  | { kind: 'stepSwap'; stepId: number; otherStepId: number }
  | { kind: 'partAdd'; partId: number; firstStepId: number; lastStepId: number; name: string }
  | {
      kind: 'partSettings';
      partId: number;
      name: string;
      firstStepId: number;
      lastStepId: number;
    }
  | { kind: 'partRemove'; partId: number }
  | { kind: 'partStart'; partId: number; stepId: number; name: string }
  | { kind: 'partEnd'; stepId: number }
  | { kind: 'videoName'; videoId: number; name: string | null }
  | { kind: 'videoStart'; videoId: number; startSeconds: number }
  | { kind: 'spotAdd'; spotId: number }
  | { kind: 'spotRemove'; spotId: number }
  | { kind: 'spotAssign'; spotId: number; person: StudioPerson | null }
  | { kind: 'tracks'; tracks: Readonly<Record<number, readonly Keyframe[]>> };

type Edit<TKind extends StudioChange['kind']> = (
  draft: Draft<StudioDocument>,
  change: Extract<StudioChange, { kind: TKind }>,
) => void;

const liesOnABorder = (timeline: readonly TimedStep[], seconds: number): boolean =>
  timeline.some(
    (step) => nearBorder(step.startSeconds, seconds) || nearBorder(step.endSeconds, seconds),
  );

const holdingStepOf = (timeline: readonly TimedStep[], seconds: number): TimedStep | null =>
  timeline.find(
    (step) =>
      seconds > step.startSeconds + STEP_BORDER_TOLERANCE_SECONDS &&
      seconds < step.endSeconds - STEP_BORDER_TOLERANCE_SECONDS,
  ) ?? null;

const insideTheMusic = (seconds: number, lengthSeconds: number): boolean =>
  seconds >= 0 && seconds < lengthSeconds - STEP_BORDER_TOLERANCE_SECONDS;

const withinTheMusicOf = (timeline: readonly TimedStep[], lengthSeconds: number): TimedStep[] =>
  timeline.filter((step) => step.endSeconds <= lengthSeconds + STEP_BORDER_TOLERANCE_SECONDS);

const touchingBeforeOf = (timeline: readonly TimedStep[], index: number): TimedStep | null => {
  const before = timeline[index - 1];
  const after = timeline[index];

  return before !== undefined &&
    after !== undefined &&
    nearBorder(before.endSeconds, after.startSeconds)
    ? before
    : null;
};

const touchingAfterOf = (timeline: readonly TimedStep[], index: number): TimedStep | null => {
  const before = timeline[index];
  const after = timeline[index + 1];

  return before !== undefined &&
    after !== undefined &&
    nearBorder(before.endSeconds, after.startSeconds)
    ? after
    : null;
};

const overlapping = (left: StepSpanAdd, right: TimedStep | StepSpanAdd): boolean =>
  left.startSeconds < right.endSeconds - STEP_BORDER_TOLERANCE_SECONDS &&
  right.startSeconds < left.endSeconds - STEP_BORDER_TOLERANCE_SECONDS;

const splitInto = (
  draft: Draft<StudioDocument>,
  holding: TimedStep,
  stepId: number,
  atSeconds: number,
): void => {
  const owner = itemOf(draft.steps, holding.stepId);
  if (owner === null) {
    return;
  }

  draft.steps[stepId] = stepBetween(atSeconds, holding.endSeconds, owner.endNeedsCheck);
  owner.endSeconds = atSeconds;
  owner.endNeedsCheck = false;
  for (const partId of idsOf(draft.parts)) {
    const part = itemOf(draft.parts, partId);
    if (part !== null && part.lastStepId === holding.stepId) {
      part.lastStepId = stepId;
    }
  }
};

const stepMarked: Edit<'stepMark'> = (
  draft,
  { stepId, openingStepId, atSeconds, lengthSeconds },
) => {
  const timeline = withinTheMusicOf(timelineStepsOf(draft), lengthSeconds);
  if (
    !insideTheMusic(atSeconds, lengthSeconds) ||
    itemOf(draft.steps, stepId) !== null ||
    liesOnABorder(timeline, atSeconds)
  ) {
    return;
  }

  const holding = holdingStepOf(timeline, atSeconds);
  if (holding !== null) {
    splitInto(draft, holding, stepId, atSeconds);
    return;
  }

  if (timeline.length === 0 && atSeconds > STEP_BORDER_TOLERANCE_SECONDS) {
    draft.steps[openingStepId] = stepBetween(0, atSeconds, false);
  }
  const following = timeline.find((step) => step.startSeconds > atSeconds);
  draft.steps[stepId] = stepBetween(atSeconds, following?.startSeconds ?? lengthSeconds, false);
};

const stepMoved: Edit<'stepMove'> = (draft, { stepId, atSeconds }) => {
  const timeline = timelineStepsOf(draft);
  const index = timeline.findIndex((step) => step.stepId === stepId);
  const moved = timeline[index];
  const step = itemOf(draft.steps, stepId);
  if (moved === undefined || step === null) {
    return;
  }

  if (nearBorder(moved.startSeconds, atSeconds)) {
    return;
  }

  const touching = touchingBeforeOf(timeline, index);
  const fitsBefore =
    touching === null
      ? atSeconds >= (timeline[index - 1]?.endSeconds ?? 0)
      : atSeconds > touching.startSeconds + STEP_BORDER_TOLERANCE_SECONDS;
  if (!fitsBefore || atSeconds >= moved.endSeconds - STEP_BORDER_TOLERANCE_SECONDS) {
    return;
  }

  step.startSeconds = atSeconds;
  step.startNeedsCheck = false;
  const previous = touching === null ? null : itemOf(draft.steps, touching.stepId);
  if (previous !== null) {
    previous.endSeconds = atSeconds;
    previous.endNeedsCheck = false;
  }
};

const stepRenamed: Edit<'stepName'> = (draft, { stepId, name }) => {
  const step = itemOf(draft.steps, stepId);
  if (step !== null) {
    step.name = name;
  }
};

const orderOf = (document: StudioDocument): number[] =>
  timelineStepsOf(document).map((step) => step.stepId);

interface StepRange {
  first: number;
  last: number;
}

const rangeOf = (
  order: readonly number[],
  firstStepId: number | null,
  lastStepId: number | null,
): StepRange | null => {
  const first = firstStepId === null ? -1 : order.indexOf(firstStepId);
  const last = lastStepId === null ? -1 : order.indexOf(lastStepId);

  return first < 0 || last < first ? null : { first, last };
};

const overlaps = (left: StepRange, right: StepRange): boolean =>
  left.first <= right.last && right.first <= left.last;

const rangeFits = (
  document: StudioDocument,
  partId: number,
  firstStepId: number,
  lastStepId: number,
): boolean => {
  const order = orderOf(document);
  const wanted = rangeOf(order, firstStepId, lastStepId);

  return (
    wanted !== null &&
    idsOf(document.parts).every((otherId) => {
      const other = itemOf(document.parts, otherId);
      const range = other === null ? null : rangeOf(order, other.firstStepId, other.lastStepId);
      return otherId === partId || range === null || !overlaps(range, wanted);
    })
  );
};

export const dropStep = (draft: Draft<StudioDocument>, stepId: number): void => {
  if (itemOf(draft.steps, stepId) === null) {
    return;
  }

  const order = orderOf(draft);
  const index = order.indexOf(stepId);
  const previous = index < 0 ? undefined : order[index - 1];
  const next = index < 0 ? undefined : order[index + 1];

  for (const partId of idsOf(draft.parts)) {
    const part = itemOf(draft.parts, partId);
    if (part !== null && part.firstStepId === stepId && part.lastStepId === stepId) {
      delete draft.parts[partId];
    } else if (part !== null && part.firstStepId === stepId) {
      part.firstStepId = next ?? null;
    } else if (part !== null && part.lastStepId === stepId) {
      part.lastStepId = previous ?? null;
    }
  }
  delete draft.steps[stepId];
};

const stepRemoved: Edit<'stepRemove'> = (draft, { stepId }) => {
  const timeline = timelineStepsOf(draft);
  const index = timeline.findIndex((step) => step.stepId === stepId);
  const removed = timeline[index];
  const touching = index < 0 ? null : touchingBeforeOf(timeline, index);
  const absorbing = touching === null ? null : itemOf(draft.steps, touching.stepId);

  if (absorbing !== null && removed !== undefined) {
    absorbing.endSeconds = removed.endSeconds;
    absorbing.endNeedsCheck = false;
  }
  dropStep(draft, stepId);
};

const stepsAdded: Edit<'stepsAdd'> = (draft, { steps }) => {
  const timeline = timelineStepsOf(draft);
  const fits = steps.every(
    (added, index) =>
      itemOf(draft.steps, added.stepId) === null &&
      added.endSeconds - added.startSeconds >= STEP_BORDER_TOLERANCE_SECONDS &&
      !timeline.some((step) => overlapping(added, step)) &&
      !steps.some((other, otherIndex) => otherIndex !== index && overlapping(added, other)),
  );
  if (!fits) {
    return;
  }

  for (const added of steps) {
    draft.steps[added.stepId] = stepBetween(added.startSeconds, added.endSeconds, false);
  }
};

const stepEnded: Edit<'stepEnd'> = (draft, { stepId, atSeconds }) => {
  const timeline = timelineStepsOf(draft);
  const index = timeline.findIndex((step) => step.stepId === stepId);
  const moved = timeline[index];
  const step = itemOf(draft.steps, stepId);
  if (moved === undefined || step === null || nearBorder(moved.endSeconds, atSeconds)) {
    return;
  }

  const touching = touchingAfterOf(timeline, index);
  const fitsAfter =
    touching === null
      ? atSeconds <= (timeline[index + 1]?.startSeconds ?? Number.POSITIVE_INFINITY)
      : atSeconds < touching.endSeconds - STEP_BORDER_TOLERANCE_SECONDS;
  if (!fitsAfter || atSeconds <= moved.startSeconds + STEP_BORDER_TOLERANCE_SECONDS) {
    return;
  }

  step.endSeconds = atSeconds;
  step.endNeedsCheck = false;
  const next = touching === null ? null : itemOf(draft.steps, touching.stepId);
  if (next !== null) {
    next.startSeconds = atSeconds;
    next.startNeedsCheck = false;
  }
};

const stepSplitAt: Edit<'stepSplit'> = (draft, { stepId, newStepId, atSeconds }) => {
  const holding = holdingStepOf(timelineStepsOf(draft), atSeconds);
  if (holding?.stepId === stepId && itemOf(draft.steps, newStepId) === null) {
    splitInto(draft, holding, newStepId, atSeconds);
  }
};

const stepMerged: Edit<'stepMerge'> = (draft, { stepId }) => {
  const timeline = timelineStepsOf(draft);
  const index = timeline.findIndex((step) => step.stepId === stepId);
  const following = timeline[index + 1];
  const step = itemOf(draft.steps, stepId);
  const next = following === undefined ? null : itemOf(draft.steps, following.stepId);
  if (index < 0 || following === undefined || step === null || next === null) {
    return;
  }

  step.endSeconds = following.endSeconds;
  step.endNeedsCheck = false;
  if (step.name.trim() === '') {
    step.name = next.name;
  }
  dropStep(draft, following.stepId);
};

const stepChecked: Edit<'stepCheck'> = (draft, { stepId, border }) => {
  const timeline = timelineStepsOf(draft);
  const index = timeline.findIndex((step) => step.stepId === stepId);
  const step = itemOf(draft.steps, stepId);
  if (index < 0 || step === null) {
    return;
  }

  const touching =
    border === 'start' ? touchingBeforeOf(timeline, index) : touchingAfterOf(timeline, index);
  const neighbour = touching === null ? null : itemOf(draft.steps, touching.stepId);
  if (border === 'start') {
    step.startNeedsCheck = false;
    if (neighbour !== null) {
      neighbour.endNeedsCheck = false;
    }
    return;
  }

  step.endNeedsCheck = false;
  if (neighbour !== null) {
    neighbour.startNeedsCheck = false;
  }
};

const stepsSwapped: Edit<'stepSwap'> = (draft, { stepId, otherStepId }) => {
  const timeline = timelineStepsOf(draft);
  const left = timeline.find((step) => step.stepId === stepId);
  const right = timeline.find((step) => step.stepId === otherStepId);
  const leftStep = itemOf(draft.steps, stepId);
  const rightStep = itemOf(draft.steps, otherStepId);
  if (
    stepId === otherStepId ||
    left === undefined ||
    right === undefined ||
    leftStep === null ||
    rightStep === null
  ) {
    return;
  }

  const tracks = swappedTracksOf(draft, left, right);
  if (tracks === null) {
    return;
  }

  const leftName = leftStep.name;
  leftStep.name = rightStep.name;
  rightStep.name = leftName;
  for (const spotId of idsOf(tracks)) {
    const keyframes = itemOf(tracks, spotId);
    if (keyframes !== null) {
      draft.tracks[spotId] = keyframes;
    }
  }
};

interface PartSpan {
  partId: number;
  range: StepRange;
}

const partSpansOf = (document: StudioDocument, order: readonly number[]): PartSpan[] =>
  idsOf(document.parts).flatMap((partId) => {
    const part = itemOf(document.parts, partId);
    const range = part === null ? null : rangeOf(order, part.firstStepId, part.lastStepId);

    return range === null ? [] : [{ partId, range }];
  });

const holdingSpanOf = (spans: readonly PartSpan[], index: number): PartSpan | null =>
  spans.find(({ range }) => range.first <= index && index <= range.last) ?? null;

const freeEndOf = (spans: readonly PartSpan[], index: number, lastIndex: number): number =>
  spans
    .filter(({ range }) => range.first > index)
    .reduce((end, { range }) => Math.min(end, range.first - 1), lastIndex);

const partStarted: Edit<'partStart'> = (draft, { partId, stepId, name }) => {
  const order = orderOf(draft);
  const index = order.indexOf(stepId);
  if (index < 0 || name.trim() === '' || itemOf(draft.parts, partId) !== null) {
    return;
  }

  const spans = partSpansOf(draft, order);
  const holding = holdingSpanOf(spans, index);
  const split = holding === null ? null : itemOf(draft.parts, holding.partId);
  if (holding !== null && (split === null || holding.range.first === index)) {
    return;
  }

  const lastIndex =
    holding === null ? freeEndOf(spans, index, order.length - 1) : holding.range.last;
  draft.parts[partId] = { name, firstStepId: stepId, lastStepId: order[lastIndex] ?? stepId };
  if (split !== null) {
    split.lastStepId = order[index - 1] ?? null;
  }
};

const partEnded: Edit<'partEnd'> = (draft, { stepId }) => {
  const order = orderOf(draft);
  const index = order.indexOf(stepId);
  const spans = partSpansOf(draft, order);
  const before = spans
    .filter(({ range }) => range.last < index)
    .sort((left, right) => right.range.last - left.range.last);
  const ending = holdingSpanOf(spans, index) ?? before[0] ?? null;
  const part = ending === null ? null : itemOf(draft.parts, ending.partId);
  if (index < 0 || ending === null || part === null || ending.range.last === index) {
    return;
  }

  part.lastStepId = stepId;
};

const partAdded: Edit<'partAdd'> = (draft, { partId, firstStepId, lastStepId, name }) => {
  if (itemOf(draft.parts, partId) === null && rangeFits(draft, partId, firstStepId, lastStepId)) {
    draft.parts[partId] = { name, firstStepId, lastStepId };
  }
};

const partSet: Edit<'partSettings'> = (draft, { partId, name, firstStepId, lastStepId }) => {
  const part = itemOf(draft.parts, partId);
  if (part === null) {
    return;
  }

  part.name = name;
  if (rangeFits(draft, partId, firstStepId, lastStepId)) {
    part.firstStepId = firstStepId;
    part.lastStepId = lastStepId;
  }
};

const spotAssigned: Edit<'spotAssign'> = (draft, { spotId, person }) => {
  const spot = itemOf(draft.spots, spotId);
  if (spot === null) {
    return;
  }

  for (const otherId of idsOf(draft.spots)) {
    const other = itemOf(draft.spots, otherId);
    if (otherId !== spotId && person !== null && other?.person?.personId === person.personId) {
      other.person = null;
    }
  }
  spot.person = person;
};

const spotRemoved: Edit<'spotRemove'> = (draft, { spotId }) => {
  if (itemOf(draft.spots, spotId) === null) {
    return;
  }

  delete draft.spots[spotId];
  delete draft.tracks[spotId];
  draft.spotOrder = draft.spotOrder.filter((id) => id !== spotId);
};

const tracksSet: Edit<'tracks'> = (draft, { tracks }) => {
  for (const spotId of idsOf(tracks)) {
    const keyframes = itemOf(tracks, spotId);
    const known = itemOf(draft.tracks, spotId);
    if (
      keyframes !== null &&
      itemOf(draft.spots, spotId) !== null &&
      (known === null || !sameValue(known, keyframes))
    ) {
      draft.tracks[spotId] = keyframes.map((keyframe) => ({ ...keyframe }));
    }
  }
};

const songOrdered: Edit<'songOrder'> = (draft, { songIds }) => {
  const known = new Set(draft.songOrder);
  const listed = songIds.filter((songId) => known.has(songId));
  const missing = draft.songOrder.filter((songId) => !listed.includes(songId));

  draft.songOrder = [...listed, ...missing];
};

const songSet: Edit<'songSettings'> = (draft, change) => {
  const song = itemOf(draft.songs, change.songId);
  if (song !== null) {
    song.startSeconds = change.startSeconds;
    song.endSeconds = change.endSeconds;
    song.firstBeatSeconds = change.firstBeatSeconds;
    song.tempoBpm = change.tempoBpm;
  }
};

export const applyChange = (draft: Draft<StudioDocument>, change: StudioChange): void => {
  switch (change.kind) {
    case 'songOrder':
      songOrdered(draft, change);
      return;
    case 'songSettings':
      songSet(draft, change);
      return;
    case 'stepMark':
      stepMarked(draft, change);
      return;
    case 'stepMove':
      stepMoved(draft, change);
      return;
    case 'stepsAdd':
      stepsAdded(draft, change);
      return;
    case 'stepEnd':
      stepEnded(draft, change);
      return;
    case 'stepSplit':
      stepSplitAt(draft, change);
      return;
    case 'stepMerge':
      stepMerged(draft, change);
      return;
    case 'stepCheck':
      stepChecked(draft, change);
      return;
    case 'stepName':
      stepRenamed(draft, change);
      return;
    case 'stepRemove':
      stepRemoved(draft, change);
      return;
    case 'stepDelete':
      dropStep(draft, change.stepId);
      return;
    case 'stepSwap':
      stepsSwapped(draft, change);
      return;
    case 'partAdd':
      partAdded(draft, change);
      return;
    case 'partSettings':
      partSet(draft, change);
      return;
    case 'partRemove': {
      delete draft.parts[change.partId];
      return;
    }
    case 'partStart':
      partStarted(draft, change);
      return;
    case 'partEnd':
      partEnded(draft, change);
      return;
    case 'videoName': {
      const video = itemOf(draft.videos, change.videoId);
      if (video !== null) {
        video.name = change.name;
      }
      return;
    }
    case 'videoStart': {
      const video = itemOf(draft.videos, change.videoId);
      if (video !== null) {
        video.startSeconds = change.startSeconds;
      }
      return;
    }
    case 'spotAdd': {
      if (itemOf(draft.spots, change.spotId) === null) {
        draft.spots[change.spotId] = { person: null };
        draft.spotOrder = [...draft.spotOrder, change.spotId];
      }
      return;
    }
    case 'spotRemove':
      spotRemoved(draft, change);
      return;
    case 'spotAssign':
      spotAssigned(draft, change);
      return;
    case 'tracks':
      tracksSet(draft, change);
      return;
  }
};

export const mergeKeyOf = (change: StudioChange): string | null => {
  switch (change.kind) {
    case 'songSettings':
      return `song:${change.songId}`;
    case 'stepMove':
      return `stepMove:${change.stepId}`;
    case 'stepEnd':
      return `stepEnd:${change.stepId}`;
    case 'stepName':
      return `stepName:${change.stepId}`;
    case 'partSettings':
      return `partSettings:${change.partId}`;
    case 'videoName':
      return `videoName:${change.videoId}`;
    case 'videoStart':
      return `videoStart:${change.videoId}`;
    case 'tracks':
      return `tracks:${idsOf(change.tracks)
        .sort((left, right) => left - right)
        .join(',')}`;
    default:
      return null;
  }
};
