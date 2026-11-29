import type { MusicCut } from '../models/music-timeline';
import { timelineSecondsOf } from '../models/music-timeline';
import { KEY_TOLERANCE_SECONDS } from '../models/studio-edits';
import { endAnchorAt } from '../models/studio-formation';
import type { Keyframe } from '../models/studio-schemas';
import type { TimedStep } from './document-projection';
import { placedCutsOf } from './song-cuts';
import type { StudioDocument } from './studio-document';
import { idsOf, itemOf } from './studio-document';

interface PlacedKeyframe {
  keyframe: Keyframe;
  seconds: number | null;
}

type TimedKeyframe = PlacedKeyframe & { seconds: number };

const holds = (step: TimedStep, seconds: number): boolean =>
  seconds > step.startSeconds + KEY_TOLERANCE_SECONDS &&
  seconds <= step.endSeconds + KEY_TOLERANCE_SECONDS;

const carriedInto = (from: TimedStep, to: TimedStep, seconds: number): number =>
  to.startSeconds +
  ((seconds - from.startSeconds) * (to.endSeconds - to.startSeconds)) /
    (from.endSeconds - from.startSeconds);

const targetOf = (left: TimedStep, right: TimedStep, seconds: number | null): number | null => {
  if (seconds === null) {
    return null;
  }
  if (holds(left, seconds)) {
    return carriedInto(left, right, seconds);
  }

  return holds(right, seconds) ? carriedInto(right, left, seconds) : null;
};

const isTimed = (placed: PlacedKeyframe): placed is TimedKeyframe => placed.seconds !== null;

type TrackSwap =
  | { kind: 'refused' }
  | { kind: 'kept' }
  | { kind: 'swapped'; keyframes: Keyframe[] };

const swappedTrackOf = (
  keyframes: readonly Keyframe[],
  cuts: readonly MusicCut[],
  left: TimedStep,
  right: TimedStep,
): TrackSwap => {
  const swapped: PlacedKeyframe[] = [];
  let touched = false;
  for (const keyframe of keyframes) {
    const seconds = timelineSecondsOf(cuts, keyframe);
    const target = targetOf(left, right, seconds);
    const anchor = target === null ? null : endAnchorAt(cuts, target);
    if (target !== null && anchor === null) {
      return { kind: 'refused' };
    }
    touched ||= target !== null;
    swapped.push(
      anchor === null
        ? { keyframe, seconds }
        : { keyframe: { ...keyframe, ...anchor }, seconds: target },
    );
  }

  if (!touched) {
    return { kind: 'kept' };
  }

  const timed = swapped.filter(isTimed).sort((one, other) => one.seconds - other.seconds);
  const untimed = swapped.filter((placed) => !isTimed(placed));

  return { kind: 'swapped', keyframes: [...timed, ...untimed].map((placed) => placed.keyframe) };
};

const withinTheMusic = (cuts: readonly MusicCut[], step: TimedStep): boolean =>
  step.endSeconds <= (cuts.at(-1)?.timelineEnd ?? 0) + KEY_TOLERANCE_SECONDS;

export const swappedTracksOf = (
  document: StudioDocument,
  left: TimedStep,
  right: TimedStep,
): Record<number, Keyframe[]> | null => {
  const cuts = placedCutsOf(document);
  if (!withinTheMusic(cuts, left) || !withinTheMusic(cuts, right)) {
    return null;
  }

  const tracks: Record<number, Keyframe[]> = {};
  for (const spotId of idsOf(document.tracks)) {
    const keyframes = itemOf(document.tracks, spotId) ?? [];
    const swap = swappedTrackOf(keyframes, cuts, left, right);
    if (swap.kind === 'refused') {
      return null;
    }
    if (swap.kind === 'swapped') {
      tracks[spotId] = swap.keyframes;
    }
  }

  return tracks;
};
