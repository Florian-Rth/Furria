import type { Draft } from 'immer';
import { current, isDraft } from 'immer';
import { nearBorder, STEP_BORDER_TOLERANCE_SECONDS } from '../models/step-borders';
import type { Keyframe } from '../models/studio-schemas';
import type { TimedStep } from './document-projection';
import { timelineStepsOf } from './document-projection';
import { carriedTracksOf, documentMotionOf } from './document-tracks';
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
  | { kind: 'stepMove'; stepId: number; atSeconds: number }
  | { kind: 'stepsAdd'; steps: readonly StepSpanAdd[] }
  | { kind: 'stepEnd'; stepId: number; atSeconds: number }
  | { kind: 'stepSplit'; stepId: number; newStepId: number; atSeconds: number }
  | { kind: 'stepMerge'; stepId: number }
  | { kind: 'stepCheck'; stepId: number; border: StepBorderSide }
  | { kind: 'stepName'; stepId: number; name: string }
  | { kind: 'stepDelete'; stepId: number }
  | { kind: 'stepSwap'; stepId: number; otherStepId: number }
  | { kind: 'videoName'; videoId: number; name: string | null }
  | { kind: 'videoStart'; videoId: number; startSeconds: number }
  | { kind: 'tracks'; tracks: Readonly<Record<number, readonly Keyframe[]>> };

type Edit<TKind extends StudioChange['kind']> = (
  draft: Draft<StudioDocument>,
  change: Extract<StudioChange, { kind: TKind }>,
) => void;

const holdingStepOf = (timeline: readonly TimedStep[], seconds: number): TimedStep | null =>
  timeline.find(
    (step) =>
      seconds > step.startSeconds + STEP_BORDER_TOLERANCE_SECONDS &&
      seconds < step.endSeconds - STEP_BORDER_TOLERANCE_SECONDS,
  ) ?? null;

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

export const dropStep = (draft: Draft<StudioDocument>, stepId: number): void => {
  delete draft.steps[stepId];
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

const snapshotOf = (draft: Draft<StudioDocument>): StudioDocument =>
  isDraft(draft) ? current(draft) : draft;

const tracksStored = (
  draft: Draft<StudioDocument>,
  tracks: ReadonlyMap<number, readonly Keyframe[]>,
): void => {
  for (const [spotId, keyframes] of tracks) {
    draft.tracks[spotId] = [...keyframes];
  }
};

const stepsSwapped: Edit<'stepSwap'> = (draft, { stepId, otherStepId }) => {
  const leftStep = itemOf(draft.steps, stepId);
  const rightStep = itemOf(draft.steps, otherStepId);
  if (stepId === otherStepId || leftStep === null || rightStep === null) {
    return;
  }

  const tracks = swappedTracksOf(snapshotOf(draft), stepId, otherStepId);
  if (tracks === null) {
    return;
  }

  const leftName = leftStep.name;
  leftStep.name = rightStep.name;
  rightStep.name = leftName;
  tracksStored(draft, tracks);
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

const editApplied = (draft: Draft<StudioDocument>, change: StudioChange): void => {
  switch (change.kind) {
    case 'songOrder':
      songOrdered(draft, change);
      return;
    case 'songSettings':
      songSet(draft, change);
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
    case 'stepDelete':
      dropStep(draft, change.stepId);
      return;
    case 'stepSwap':
      stepsSwapped(draft, change);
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
        video.needsCheck = false;
      }
      return;
    }
    case 'tracks':
      tracksSet(draft, change);
      return;
  }
};

const BORDER_CHANGE_KINDS: ReadonlySet<StudioChange['kind']> = new Set([
  'stepMove',
  'stepEnd',
  'stepsAdd',
  'stepSplit',
  'stepMerge',
  'stepDelete',
]);

export const applyChange = (draft: Draft<StudioDocument>, change: StudioChange): void => {
  const motionBefore = BORDER_CHANGE_KINDS.has(change.kind)
    ? documentMotionOf(snapshotOf(draft))
    : null;
  editApplied(draft, change);
  if (motionBefore !== null) {
    tracksStored(draft, carriedTracksOf(snapshotOf(draft), motionBefore));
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
