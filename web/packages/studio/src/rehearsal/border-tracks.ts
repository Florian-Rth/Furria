import type { SpotPath, SpotPose, TimedKeyframe } from '../models/choreography-motion';
import { SWITCH_EASING } from '../models/choreography-motion';
import type { CountMark, TimelineRange } from '../models/music-timeline';
import { EDGE_TOLERANCE_SECONDS } from '../models/music-timeline';
import { KEY_TOLERANCE_SECONDS } from '../models/studio-edits';
import { sameTrack } from '../models/studio-movement';
import type { PictureStep, StepPicture } from './step-pictures';
import {
  byTime,
  HOLD_EASING,
  isNear,
  movesInto,
  poseOf,
  stepPicturesOf,
  walkOf,
} from './step-pictures';
import type { SpotTracks, Track } from './step-walks';
import { clampedTo, fittedWindowOf, NO_TRACKS, retimedOf, walkWindowOf } from './step-walks';

type TrackFollow = (keyframes: Track) => Track;

interface TimeShift {
  from: number;
  to: number;
  stretches: boolean;
}

interface ShiftedKeyframe {
  keyframe: TimedKeyframe;
  changes: boolean;
}

const stretchedBetween = (left: TimeShift, right: TimeShift, seconds: number): number => {
  const span = right.from - left.from;

  return span <= EDGE_TOLERANCE_SECONDS
    ? right.to
    : left.to + ((seconds - left.from) * (right.to - left.to)) / span;
};

const shiftedOf = (shifts: readonly TimeShift[], seconds: number): number => {
  const index = shifts.findIndex((shift) => seconds <= shift.from + KEY_TOLERANCE_SECONDS);
  const right = shifts[index];
  const left = shifts[index - 1];
  const last = shifts.at(-1);

  if (right === undefined) {
    return last === undefined ? seconds : Math.max(seconds, last.to);
  }
  if (isNear(seconds, right.from)) {
    return right.to;
  }
  if (left === undefined) {
    return Math.min(seconds, right.to);
  }

  return right.stretches
    ? stretchedBetween(left, right, seconds)
    : clampedTo(seconds, { start: left.to, end: right.to });
};

const changesAt = (keyframes: Track, index: number): boolean =>
  keyframes[index]?.easing === SWITCH_EASING || movesInto(keyframes, index);

const groupedByTimeOf = (shifted: readonly ShiftedKeyframe[]): ShiftedKeyframe[][] => {
  const groups: ShiftedKeyframe[][] = [];
  for (const entry of shifted) {
    const group = groups.at(-1);
    const head = group?.[0];
    if (
      group !== undefined &&
      head !== undefined &&
      isNear(head.keyframe.seconds, entry.keyframe.seconds)
    ) {
      group.push(entry);
    } else {
      groups.push([entry]);
    }
  }

  return groups;
};

const mergedOf = (shifted: readonly ShiftedKeyframe[]): TimedKeyframe[] =>
  groupedByTimeOf(shifted).flatMap((group) => {
    const head = group[0];
    const kept = group.findLast((entry) => entry.changes) ?? group.at(-1);

    return head === undefined || kept === undefined
      ? []
      : [{ ...kept.keyframe, seconds: head.keyframe.seconds }];
  });

const shiftedTrackOf = (keyframes: Track, shifts: readonly TimeShift[]): TimedKeyframe[] =>
  mergedOf(
    keyframes.map((keyframe, index) => ({
      keyframe: { ...keyframe, seconds: shiftedOf(shifts, keyframe.seconds) },
      changes: changesAt(keyframes, index),
    })),
  );

const heldAtOf = (pose: SpotPose, seconds: number): TimedKeyframe => ({
  seconds,
  position: pose.position,
  bend: null,
  easing: HOLD_EASING,
  facingDegrees: pose.facingDegrees,
});

const unmatchedOf = (
  pictures: readonly StepPicture[],
  others: readonly StepPicture[],
): StepPicture[] =>
  pictures.filter((picture) => !others.some((other) => isNear(other.at, picture.at)));

interface PictureMove {
  from: StepPicture;
  to: StepPicture;
  next: StepPicture | null;
  movedNext: StepPicture | null;
}

const moveOf = (
  before: readonly StepPicture[],
  after: readonly StepPicture[],
): PictureMove | null => {
  const vanished = unmatchedOf(before, after);
  const appeared = unmatchedOf(after, before);
  const [from] = vanished;
  const [to] = appeared;
  const isOneMove = vanished.length === 1 && appeared.length === 1;

  return !isOneMove || from === undefined || to === undefined || from.stepId !== to.stepId
    ? null
    : {
        from,
        to,
        next: before[before.indexOf(from) + 1] ?? null,
        movedNext: after[after.indexOf(to) + 1] ?? null,
      };
};

interface WalkFit {
  picture: StepPicture;
  window: TimelineRange;
  fittedWindow: TimelineRange;
}

const walkFitOf = (
  paths: readonly SpotPath[],
  picture: StepPicture | null,
  moved: StepPicture | null,
  marks: readonly CountMark[],
): WalkFit | null => {
  const window = picture === null ? null : walkWindowOf(paths, picture);
  const room = moved?.walkRoom ?? null;

  return picture === null || window === null || room === null
    ? null
    : { picture, window, fittedWindow: fittedWindowOf(window, picture.at, room, marks) };
};

const fitShiftsOf = (fit: WalkFit | null): TimeShift[] =>
  fit === null
    ? []
    : [
        { from: fit.window.start, to: fit.fittedWindow.start, stretches: false },
        { from: fit.window.end, to: fit.fittedWindow.end, stretches: true },
      ];

const roomStartShiftsOf = ({ from }: PictureMove): TimeShift[] => {
  if (from.walkRoom !== null) {
    return [{ from: from.walkRoom.start, to: from.walkRoom.start, stretches: false }];
  }

  return from.at > KEY_TOLERANCE_SECONDS ? [{ from: 0, to: 0, stretches: false }] : [];
};

const moveShiftsOf = (
  move: PictureMove,
  own: WalkFit | null,
  next: WalkFit | null,
): TimeShift[] => [
  ...roomStartShiftsOf(move),
  ...fitShiftsOf(own),
  { from: move.from.at, to: move.to.at, stretches: false },
  ...fitShiftsOf(next),
  ...(move.next === null ? [] : [{ from: move.next.at, to: move.next.at, stretches: false }]),
];

const pinsOf = (keyframes: Track, fit: WalkFit | null): TimedKeyframe[] => {
  const walk = fit === null ? null : walkOf(keyframes, fit.picture);
  const held = walk === null ? null : poseOf(keyframes, walk.start);

  return fit === null || walk === null || held === null
    ? []
    : [heldAtOf(held, retimedOf(fit.window, fit.fittedWindow)(walk.start))];
};

const movedTrackOf = (
  paths: readonly SpotPath[],
  move: PictureMove,
  marks: readonly CountMark[],
): TrackFollow => {
  const own = walkFitOf(paths, move.from, move.to, marks);
  const next = walkFitOf(paths, move.next, move.movedNext, marks);
  const shifts = moveShiftsOf(move, own, next);

  return (keyframes) => {
    const shifted = shiftedTrackOf(keyframes, shifts);
    const pins = [...pinsOf(keyframes, own), ...pinsOf(keyframes, next)].filter(
      (pin) => !shifted.some((keyframe) => isNear(keyframe.seconds, pin.seconds)),
    );

    return [...shifted, ...pins].toSorted(byTime);
  };
};

const settledOf = (keyframe: TimedKeyframe, at: TimedKeyframe): TimedKeyframe => ({
  ...keyframe,
  position: at.position,
  bend: null,
  facingDegrees: at.facingDegrees,
});

const switchFoldedOf = (keyframes: Track, index: number, nextAt: number): Track => {
  const switched = keyframes[index];
  const before = keyframes[index - 1];
  if (switched === undefined || before === undefined) {
    return keyframes;
  }

  const changeIndex = keyframes.findIndex(
    (keyframe, at) =>
      at > index && keyframe.seconds <= nextAt + KEY_TOLERANCE_SECONDS && changesAt(keyframes, at),
  );
  const changesBeforeNext = changeIndex >= 0;
  const isHeld = (keyframe: TimedKeyframe, at: number): boolean =>
    at > index &&
    (changesBeforeNext ? at < changeIndex : keyframe.seconds < nextAt - KEY_TOLERANCE_SECONDS);
  const rest = keyframes.flatMap((keyframe, at) => {
    if (at === index) {
      return [];
    }

    return [isHeld(keyframe, at) ? settledOf(keyframe, before) : keyframe];
  });
  if (changesBeforeNext) {
    return rest;
  }

  const atNext = rest.find((keyframe) => isNear(keyframe.seconds, nextAt));

  return atNext === undefined
    ? [...rest, { ...switched, seconds: nextAt }].toSorted(byTime)
    : rest.map((keyframe) =>
        keyframe === atNext ? { ...keyframe, easing: SWITCH_EASING } : keyframe,
      );
};

const walkFoldedOf = (keyframes: Track, vanished: StepPicture, nextAt: number): Track => {
  const walk = walkOf(keyframes, vanished);
  const next = keyframes.find((keyframe) => isNear(keyframe.seconds, nextAt));
  if (walk === null || next === undefined || next.easing !== SWITCH_EASING) {
    return keyframes;
  }

  return keyframes.map((keyframe) => {
    if (
      keyframe.seconds < walk.end - KEY_TOLERANCE_SECONDS ||
      keyframe.seconds > nextAt + KEY_TOLERANCE_SECONDS
    ) {
      return keyframe;
    }

    return isNear(keyframe.seconds, walk.end)
      ? { ...keyframe, position: next.position, facingDegrees: next.facingDegrees }
      : { ...settledOf(keyframe, next), easing: HOLD_EASING };
  });
};

const foldedOf = (keyframes: Track, vanished: StepPicture, nextAt: number): Track => {
  const index = keyframes.findIndex((keyframe) => isNear(keyframe.seconds, vanished.at));

  return keyframes[index]?.easing === SWITCH_EASING && index > 0
    ? switchFoldedOf(keyframes, index, nextAt)
    : walkFoldedOf(keyframes, vanished, nextAt);
};

interface MovementRun {
  pin: TimedKeyframe;
  first: number;
  last: number;
}

const runEndOf = (keyframes: Track, first: number): number => {
  const stop = keyframes.findIndex((_, index) => index > first && !movesInto(keyframes, index));

  return stop < 0 ? keyframes.length - 1 : stop - 1;
};

const movementRunsOf = (keyframes: Track): MovementRun[] =>
  keyframes.flatMap((_, index) => {
    const pin = keyframes[index - 1];

    return pin === undefined || !movesInto(keyframes, index) || movesInto(keyframes, index - 1)
      ? []
      : [{ pin, first: index, last: runEndOf(keyframes, index) }];
  });

interface Squeeze {
  run: MovementRun;
  start: number;
  retimed: (seconds: number) => number;
}

const squeezeOf = (keyframes: Track, run: MovementRun, starts: readonly number[]): Squeeze[] => {
  const end = keyframes[run.last]?.seconds;
  const crossed = starts.filter(
    (start) =>
      end !== undefined &&
      start > run.pin.seconds + KEY_TOLERANCE_SECONDS &&
      start < end - KEY_TOLERANCE_SECONDS,
  );
  if (end === undefined || crossed.length === 0) {
    return [];
  }

  const start = Math.max(...crossed);

  return [{ run, start, retimed: retimedOf({ start: run.pin.seconds, end }, { start, end }) }];
};

const squeezedOf = (keyframes: Track, starts: readonly number[]): Track => {
  const squeezes = movementRunsOf(keyframes).flatMap((run) => squeezeOf(keyframes, run, starts));
  if (squeezes.length === 0) {
    return keyframes;
  }

  const moved = keyframes.map((keyframe, index) => {
    const squeeze = squeezes.find(({ run }) => index >= run.first && index <= run.last);

    return squeeze === undefined
      ? keyframe
      : { ...keyframe, seconds: squeeze.retimed(keyframe.seconds) };
  });
  const pins = squeezes.map(({ run, start }) => ({
    ...run.pin,
    seconds: start,
    bend: null,
    easing: HOLD_EASING,
  }));

  return [...moved, ...pins].toSorted(byTime);
};

const foldedAndSqueezedOf = (
  picturesBefore: readonly StepPicture[],
  picturesAfter: readonly StepPicture[],
): TrackFollow => {
  const vanished = unmatchedOf(picturesBefore, picturesAfter);
  const appearedAt = unmatchedOf(picturesAfter, picturesBefore).map((picture) => picture.at);

  return (keyframes) =>
    squeezedOf(
      vanished.reduce((track, picture) => {
        const next = picturesAfter.find(
          (candidate) => candidate.at > picture.at + KEY_TOLERANCE_SECONDS,
        );

        return next === undefined ? track : foldedOf(track, picture, next.at);
      }, keyframes),
      appearedAt,
    );
};

const samePicturesAt = (
  picturesBefore: readonly StepPicture[],
  picturesAfter: readonly StepPicture[],
): boolean =>
  picturesBefore.length === picturesAfter.length &&
  unmatchedOf(picturesBefore, picturesAfter).length === 0;

export const tracksFollowingBordersOf = (
  paths: readonly SpotPath[],
  before: readonly PictureStep[],
  after: readonly PictureStep[],
  marks: readonly CountMark[],
): SpotTracks => {
  const picturesBefore = stepPicturesOf(before);
  const picturesAfter = stepPicturesOf(after);
  if (
    picturesBefore.length === 0 ||
    picturesAfter.length === 0 ||
    samePicturesAt(picturesBefore, picturesAfter)
  ) {
    return NO_TRACKS;
  }

  const move = moveOf(picturesBefore, picturesAfter);
  const follow =
    move === null
      ? foldedAndSqueezedOf(picturesBefore, picturesAfter)
      : movedTrackOf(paths, move, marks);

  return new Map(
    paths.flatMap((path) => {
      const followed = follow(path.keyframes);

      return sameTrack(followed, path.keyframes) ? [] : [[path.spotId, followed] as const];
    }),
  );
};
