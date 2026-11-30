import type { SpotPath, SpotPose } from '../models/choreography-motion';
import type { CountMark } from '../models/music-timeline';
import { samePlace } from '../models/studio-edits';
import { sameTrack } from '../models/studio-movement';
import type { PictureStep, StepPicture } from './step-pictures';
import { pictureTrackOf, poseOf, rewalkedOf, stepPicturesOf, walkOf } from './step-pictures';
import type { SpotTracks, Track } from './step-walks';
import {
  fittedWindowOf,
  NO_TRACKS,
  retimedOf,
  switchedTrackOf,
  walkWindowOf,
  wayOf,
} from './step-walks';
import { facedTrackOf } from './step-ways';

interface CarriedWay {
  startSeconds: number;
  way: Track;
}

const NO_WAYS: ReadonlyMap<number, CarriedWay> = new Map();

const carriedWaysOf = (
  paths: readonly SpotPath[],
  from: StepPicture,
  to: StepPicture,
  marks: readonly CountMark[],
): ReadonlyMap<number, CarriedWay> => {
  const window = walkWindowOf(paths, from);
  const room = to.walkRoom;
  if (window === null || room === null) {
    return NO_WAYS;
  }

  const retimed = retimedOf(window, fittedWindowOf(window, from.at, room, marks));

  return new Map(
    paths.flatMap((path) => {
      const walk = walkOf(path.keyframes, from);

      return walk === null
        ? []
        : [
            [
              path.spotId,
              {
                startSeconds: retimed(walk.start),
                way: wayOf(path.keyframes, walk).map((keyframe) => ({
                  ...keyframe,
                  seconds: retimed(keyframe.seconds),
                })),
              },
            ] as const,
          ];
    }),
  );
};

const posedOf = (
  keyframes: Track,
  picture: StepPicture,
  steps: readonly PictureStep[],
  pose: SpotPose,
): Track => {
  const standing = poseOf(keyframes, picture.at);
  const placed =
    standing !== null && samePlace(standing.position, pose.position)
      ? keyframes
      : pictureTrackOf(keyframes, picture, steps, pose.position);

  return poseOf(placed, picture.at)?.facingDegrees === pose.facingDegrees
    ? placed
    : facedTrackOf(placed, picture, steps, pose.facingDegrees);
};

const walkReplacedOf = (
  keyframes: Track,
  picture: StepPicture,
  carried: CarriedWay | undefined,
): Track =>
  carried === undefined
    ? switchedTrackOf(keyframes, picture)
    : rewalkedOf(keyframes, picture, carried.startSeconds, carried.way);

export const picturesSwappedOf = (
  paths: readonly SpotPath[],
  steps: readonly PictureStep[],
  stepId: number,
  otherStepId: number,
  marks: readonly CountMark[],
): SpotTracks => {
  const [first, second] = stepPicturesOf(steps).filter(
    (picture) => picture.stepId === stepId || picture.stepId === otherStepId,
  );
  if (first === undefined || second === undefined) {
    return NO_TRACKS;
  }

  const intoFirst = carriedWaysOf(paths, second, first, marks);
  const intoSecond = carriedWaysOf(paths, first, second, marks);

  return new Map(
    paths.flatMap((path) => {
      const firstPose = poseOf(path.keyframes, first.at);
      const secondPose = poseOf(path.keyframes, second.at);
      if (firstPose === null || secondPose === null) {
        return [];
      }

      const posed = posedOf(
        posedOf(path.keyframes, first, steps, secondPose),
        second,
        steps,
        firstPose,
      );
      const swapped = walkReplacedOf(
        walkReplacedOf(posed, first, intoFirst.get(path.spotId)),
        second,
        intoSecond.get(path.spotId),
      );

      return sameTrack(swapped, path.keyframes) ? [] : [[path.spotId, swapped] as const];
    }),
  );
};
