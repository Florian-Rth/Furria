import type { SpotPath } from '../models/choreography-motion';
import { timedPathsOf } from '../models/choreography-motion';
import type { CountMark } from '../models/music-timeline';
import { countMarksOf } from '../models/music-timeline';
import { STEP_BORDER_TOLERANCE_SECONDS } from '../models/step-borders';
import { anchoredKeyframesOf } from '../models/studio-formation';
import type { Keyframe } from '../models/studio-schemas';
import { tracksFollowingBordersOf } from '../rehearsal/border-tracks';
import type { PictureStep } from '../rehearsal/step-pictures';
import { stepPicturesOf } from '../rehearsal/step-pictures';
import type { SpotTracks } from '../rehearsal/step-walks';
import { timelineStepsOf } from './document-projection';
import type { PlacedSongCut } from './song-cuts';
import { placedCutsOf } from './song-cuts';
import type { StudioDocument } from './studio-document';
import { idsOf, itemOf } from './studio-document';

export interface DocumentSteps {
  cuts: readonly PlacedSongCut[];
  steps: readonly PictureStep[];
}

export interface DocumentMotion extends DocumentSteps {
  marks: readonly CountMark[];
  paths: readonly SpotPath[];
}

export const documentStepsOf = (document: StudioDocument): DocumentSteps => {
  const cuts = placedCutsOf(document);
  const musicEnd = cuts.at(-1)?.timelineEnd ?? 0;

  return {
    cuts,
    steps: timelineStepsOf(document).flatMap((step) =>
      step.endSeconds > step.startSeconds &&
      step.endSeconds <= musicEnd + STEP_BORDER_TOLERANCE_SECONDS
        ? [{ stepId: step.stepId, range: { start: step.startSeconds, end: step.endSeconds } }]
        : [],
    ),
  };
};

export const documentMotionOf = (document: StudioDocument): DocumentMotion => {
  const placed = documentStepsOf(document);

  return {
    ...placed,
    marks: countMarksOf(placed.cuts),
    paths: timedPathsOf(
      idsOf(document.tracks).map((spotId) => ({
        spotId,
        keyframes: itemOf(document.tracks, spotId) ?? [],
      })),
      placed.cuts,
    ),
  };
};

export const songAnchoredTracksOf = (
  document: StudioDocument,
  placed: DocumentSteps,
  tracks: SpotTracks,
): ReadonlyMap<number, Keyframe[]> => {
  const danceEnd = stepPicturesOf(placed.steps).at(-1)?.at;

  return new Map(
    [...tracks].map(([spotId, keyframes]) => [
      spotId,
      anchoredKeyframesOf(
        itemOf(document.tracks, spotId) ?? [],
        keyframes,
        placed.cuts,
        danceEnd === undefined ? [] : [danceEnd],
      ),
    ]),
  );
};

export const carriedTracksOf = (
  document: StudioDocument,
  motionBefore: DocumentMotion,
): ReadonlyMap<number, Keyframe[]> => {
  const placed = documentStepsOf(document);

  return songAnchoredTracksOf(
    document,
    placed,
    tracksFollowingBordersOf(
      motionBefore.paths,
      motionBefore.steps,
      placed.steps,
      motionBefore.marks,
    ),
  );
};
