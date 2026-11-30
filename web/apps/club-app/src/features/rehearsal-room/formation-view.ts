import type { SpotPath, StagePoint } from '@furria/studio/choreography-motion';
import { poseAt, walksBetween } from '@furria/studio/choreography-motion';
import type { CountMark, TimelineRange } from '@furria/studio/music-timeline';
import type { StageDot, StageScene, ViewShare } from '@furria/studio/practice-stage';
import { stageDotsAt, viewShareOf } from '@furria/studio/practice-stage';
import type { StageNameSize, StageNameSpot } from '@furria/studio/stage-names';
import { stageNamesOf } from '@furria/studio/stage-names';
import { stepNumberOf } from '@furria/studio/step-names';
import type { PictureMoves, PictureStep, StepPicture } from '@furria/studio/step-pictures';
import {
  pictureFormationOf,
  pictureTrackOf,
  stepPicturesOf,
  walkOf,
} from '@furria/studio/step-pictures';
import { countsAtOf } from '@furria/studio/step-walks';
import type { StudioDot } from '@furria/studio/studio-dots';
import { KEY_TOLERANCE_SECONDS } from '@furria/studio/studio-edits';
import { presetPointsOf } from '@furria/studio/studio-formation';
import { bendHandleOf } from '@furria/studio/studio-movement';
import type { StudioSpot, StudioStage, StudioStep } from '@furria/studio/studio-schemas';
import { stepTitleOf } from '@furria/studio/timeline-step-copy';
import type { KkRehearsalEditorStillState } from '@furria/ui/KkRehearsalEditor';
import type { KkStageInkLineKind } from '@furria/ui/KkStageInk';
import { DANCE_END, FREE_SPOT, pickedTextOf, stillLabelOf, stillTextOf } from './edit-copy';
import { lineStepsOf } from './edit-view';

const SEGMENT_SAMPLES = 8;
const WAITING_BACK_METRES = 0.5;
const SAME_SHARE = 0.002;

export interface EditorPicture {
  picture: StepPicture;
  number: number | null;
  title: string;
}

export interface EditorPictures {
  steps: readonly PictureStep[];
  all: readonly EditorPicture[];
  current: EditorPicture;
  previous: EditorPicture | null;
}

export interface FormationWay {
  key: string;
  points: readonly ViewShare[];
}

export interface FormationStill {
  key: string;
  entry: EditorPicture;
  dots: readonly StageDot[];
  current: boolean;
  suggested: boolean;
}

export interface RailStill {
  key: string;
  dots: readonly StageDot[];
  text: string;
  label: string;
  state: KkRehearsalEditorStillState;
  onPress: () => void;
}

export interface FormationEcho {
  key: string;
  x: number;
  y: number;
}

export const editorPicturesOf = (
  studioSteps: readonly StudioStep[],
  stepId: number | null,
): EditorPictures | null => {
  const timed = lineStepsOf(studioSteps);
  const steps = timed.map((step) => ({
    stepId: step.stepId,
    range: { start: step.startSeconds, end: step.endSeconds },
  }));
  const all = stepPicturesOf(steps).map((picture) => {
    const step = timed.find((candidate) => candidate.stepId === picture.stepId);
    const number = step === undefined ? null : stepNumberOf(studioSteps, step.stepId);

    return {
      picture,
      number,
      title: step === undefined || number === null ? DANCE_END : stepTitleOf(number, step.name),
    };
  });
  const index = all.findIndex((entry) => entry.picture.stepId === stepId);
  const current = all[index];

  return current === undefined ? null : { steps, all, current, previous: all[index - 1] ?? null };
};

export const facingsAt = (
  paths: readonly SpotPath[],
  seconds: number,
): ReadonlyMap<number, number | null> =>
  new Map(paths.map((path) => [path.spotId, poseAt(path, seconds)?.facingDegrees ?? null]));

export const withMovesOf = (
  formation: ReadonlyMap<number, StagePoint>,
  moves: PictureMoves | null,
): Map<number, StagePoint> => new Map([...formation, ...(moves ?? [])]);

export const waitingFormationOf = (
  spotIds: readonly number[],
  formation: ReadonlyMap<number, StagePoint>,
  stage: StudioStage,
): ReadonlyMap<number, StagePoint> => {
  const unplaced = spotIds.filter((spotId) => !formation.has(spotId));
  const points = presetPointsOf('line', unplaced.length, stage);

  return new Map(
    unplaced.flatMap((spotId, index) => {
      const point = points[index];

      return point === undefined
        ? []
        : [[spotId, { ...point, backMetres: WAITING_BACK_METRES }] as const];
    }),
  );
};

export const pictureSceneOf = (
  spots: readonly StudioSpot[],
  ownSpotId: number | null,
  stage: StudioStage,
  formation: ReadonlyMap<number, StagePoint>,
  facings: ReadonlyMap<number, number | null>,
): StageScene => ({
  paths: [...formation].map(([spotId, position]) => ({
    spotId,
    keyframes: [
      {
        seconds: 0,
        position,
        bend: null,
        easing: 'linear',
        facingDegrees: facings.get(spotId) ?? null,
      },
    ],
  })),
  spots,
  ownSpotId,
  stage,
});

const isStill = (points: readonly ViewShare[]): boolean => {
  const first = points[0];

  return points.every(
    (point) =>
      first === undefined ||
      (Math.abs(point.x - first.x) < SAME_SHARE && Math.abs(point.y - first.y) < SAME_SHARE),
  );
};

const wayTimesOf = (path: SpotPath, from: number, to: number): number[] => {
  const inner = path.keyframes
    .map((keyframe) => keyframe.seconds)
    .filter((seconds) => seconds > from && seconds < to);
  const borders = [from, ...inner, to];

  return borders.flatMap((start, index) => {
    const end = borders[index + 1];

    return end === undefined
      ? [start]
      : Array.from(
          { length: SEGMENT_SAMPLES },
          (_, sample) => start + ((end - start) * sample) / SEGMENT_SAMPLES,
        );
  });
};

const sampledWayOf = (path: SpotPath, from: number, to: number, stage: StudioStage): ViewShare[] =>
  wayTimesOf(path, from, to)
    .map((seconds) => {
      const pose = poseAt(path, seconds);

      return pose === null ? null : viewShareOf(pose.position, stage);
    })
    .filter((point) => point !== null);

const shownPathOf = (
  path: SpotPath,
  picture: StepPicture,
  steps: readonly PictureStep[],
  moves: PictureMoves | null,
): SpotPath => {
  const moved = moves?.get(path.spotId);

  return moved === undefined
    ? path
    : { spotId: path.spotId, keyframes: pictureTrackOf(path.keyframes, picture, steps, moved) };
};

export const formationWaysOf = (
  paths: readonly SpotPath[],
  picture: StepPicture,
  steps: readonly PictureStep[],
  moves: PictureMoves | null,
  stage: StudioStage,
): FormationWay[] =>
  paths.flatMap((path) => {
    const shown = shownPathOf(path, picture, steps, moves);
    const walk = walkOf(shown.keyframes, picture);
    const points = walk === null ? [] : sampledWayOf(shown, walk.start, walk.end, stage);

    return isStill(points) ? [] : [{ key: String(path.spotId), points }];
  });

export interface WayLine extends FormationWay {
  kind: KkStageInkLineKind;
}

export const pickedWaysOf = (
  ways: readonly FormationWay[],
  selected: readonly number[],
): WayLine[] =>
  ways.map((way) => ({ ...way, kind: selected.includes(Number(way.key)) ? 'picked' : 'rest' }));

export const formationEchoesOf = (ways: readonly FormationWay[]): FormationEcho[] =>
  ways.flatMap((way) => {
    const start = way.points[0];

    return start === undefined ? [] : [{ key: way.key, x: start.x, y: start.y }];
  });

export const spotsByNumberOf = (spots: readonly StudioSpot[]): number[] =>
  spots.toSorted((left, right) => left.number - right.number).map((spot) => spot.spotId);

const NO_FACINGS: ReadonlyMap<number, number | null> = new Map();

export const formationStillsOf = (
  pictures: EditorPictures,
  paths: readonly SpotPath[],
  spots: readonly StudioSpot[],
  ownSpotId: number | null,
  stage: StudioStage,
): FormationStill[] =>
  pictures.all.map((entry) => ({
    key: entry.picture.stepId === null ? 'end' : String(entry.picture.stepId),
    entry,
    dots: stageDotsAt(
      pictureSceneOf(spots, ownSpotId, stage, pictureFormationOf(paths, entry.picture), NO_FACINGS),
      0,
    ),
    current: entry === pictures.current,
    suggested: entry === pictures.previous,
  }));

export const firstNamesOf = (spots: readonly StudioSpot[]): ReadonlyMap<number, string | null> =>
  new Map(spots.map((spot) => [spot.spotId, spot.person?.firstName ?? null]));

export const railStillOf = (
  still: FormationStill,
  state: KkRehearsalEditorStillState,
  onPress: () => void,
): RailStill => ({
  key: still.key,
  dots: still.dots,
  text: stillTextOf(still.entry.number),
  label: stillLabelOf(still.entry.number, still.entry.title, state === 'suggested'),
  state,
  onPress,
});

export interface FormationName {
  key: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  name: string;
  free: boolean;
  selected: boolean;
  size: StageNameSize;
}

interface BoxSize {
  width: number;
  height: number;
}

export const formationNamesOf = (
  dots: readonly StudioDot[],
  firstNames: ReadonlyMap<number, string | null>,
  box: BoxSize | null,
): FormationName[] => {
  const named = dots.map((dot): StageNameSpot & { free: boolean; selected: boolean } => {
    const firstName = firstNames.get(dot.spotId) ?? null;

    return {
      key: String(dot.spotId),
      x: dot.x,
      y: dot.y,
      name: firstName ?? FREE_SPOT,
      free: firstName === null,
      selected: dot.selected,
    };
  });
  const places = box === null ? null : stageNamesOf(named, box, 'large');

  return named.flatMap((spot) => {
    const tag = places?.get(spot.key);

    return tag === undefined ? [] : [{ ...spot, ...tag }];
  });
};

export const COMPASS_POINTS: readonly number[] = [0, 45, 90, 135, 180, 225, 270, 315];

const FULL_TURN = 360;
const COMPASS_STEP = 45;

export const compassPointOf = (facing: number | null): number | null => {
  if (facing === null) {
    return null;
  }
  const turned = ((facing % FULL_TURN) + FULL_TURN) % FULL_TURN;

  return (Math.round(turned / COMPASS_STEP) * COMPASS_STEP) % FULL_TURN;
};

export type CommonFacing = { kind: 'same'; point: number | null } | { kind: 'mixed' };

export const commonFacingOf = (
  paths: readonly SpotPath[],
  spotIds: readonly number[],
  seconds: number,
): CommonFacing => {
  const points = [
    ...new Set(
      paths
        .filter((path) => spotIds.includes(path.spotId))
        .map((path) => compassPointOf(poseAt(path, seconds)?.facingDegrees ?? null)),
    ),
  ];
  const [only] = points;

  return points.length === 1 && only !== undefined
    ? { kind: 'same', point: only }
    : { kind: 'mixed' };
};

export interface WayHandle {
  key: string;
  spotId: number;
  index: number;
  x: number;
  y: number;
  active: boolean;
}

export interface WayHandleRef {
  spotId: number;
  index: number;
}

const pathHandlesOf = (
  { spotId, keyframes }: SpotPath,
  picture: StepPicture,
  stage: StudioStage,
  held: WayHandleRef | null,
): WayHandle[] => {
  const { walkRoom, at } = picture;

  if (walkRoom === null) {
    return [];
  }

  return keyframes.flatMap((from, index) => {
    const to = keyframes[index + 1];
    const point = bendHandleOf(keyframes, index);
    if (
      to === undefined ||
      point === null ||
      from.seconds < walkRoom.start - KEY_TOLERANCE_SECONDS ||
      to.seconds > at + KEY_TOLERANCE_SECONDS ||
      !walksBetween(from, to)
    ) {
      return [];
    }
    const share = viewShareOf(point, stage);

    return [
      {
        key: `${spotId}:${index}`,
        spotId,
        index,
        x: share.x,
        y: share.y,
        active: held?.spotId === spotId && held.index === index,
      },
    ];
  });
};

export const wayHandlesOf = (
  paths: readonly SpotPath[],
  spotIds: readonly number[],
  picture: StepPicture,
  stage: StudioStage,
  held: WayHandleRef | null,
): WayHandle[] =>
  paths
    .filter((path) => spotIds.includes(path.spotId))
    .flatMap((path) => pathHandlesOf(path, picture, stage, held));

export const sharesOfPoints = (points: readonly StagePoint[], stage: StudioStage): ViewShare[] =>
  points.map((point) => viewShareOf(point, stage));

const NAMED_MOST = 3;

export interface FormationPicked {
  text: string;
  clear: () => void;
}

export const pickedOf = (
  selected: readonly number[],
  firstNames: ReadonlyMap<number, string | null>,
  clear: () => void,
): FormationPicked | null => {
  const names = selected.flatMap((spotId) => {
    const name = firstNames.get(spotId) ?? null;

    return name === null ? [] : [name];
  });
  const named = names.length === selected.length && selected.length <= NAMED_MOST;

  return selected.length === 0
    ? null
    : { text: named ? names.join(', ') : pickedTextOf(selected.length), clear };
};

const EIGHT = 8;
const TENTHS = 10;

export type WalkSpan =
  | { kind: 'eight'; first: number; last: number }
  | { kind: 'counts'; length: number; early: number }
  | { kind: 'seconds'; length: number; early: number };

const tenthsOf = (seconds: number): number => Math.round(seconds * TENTHS) / TENTHS;

export const walkSpanOf = (
  window: TimelineRange,
  at: number,
  marks: readonly CountMark[],
): WalkSpan => {
  if (marks.length === 0) {
    return {
      kind: 'seconds',
      length: tenthsOf(window.end - window.start),
      early: tenthsOf(at - window.end),
    };
  }

  const stepCounts = countsAtOf(at, marks);
  const before = Math.round(stepCounts - countsAtOf(window.start, marks));
  const early = Math.round(stepCounts - countsAtOf(window.end, marks));

  return before <= EIGHT
    ? { kind: 'eight', first: EIGHT + 1 - before, last: EIGHT - early }
    : { kind: 'counts', length: before - early, early };
};

const metresBetween = (from: StagePoint, to: StagePoint): number =>
  Math.hypot(to.rightMetres - from.rightMetres, to.backMetres - from.backMetres);

const walkedMetresOf = (path: SpotPath, picture: StepPicture): number => {
  const walk = walkOf(path.keyframes, picture);
  if (walk === null) {
    return 0;
  }

  const points = wayTimesOf(path, walk.start, walk.end).flatMap((seconds) => {
    const pose = poseAt(path, seconds);

    return pose === null ? [] : [pose.position];
  });

  return points.reduce((metres, point, index) => {
    const before = points[index - 1];

    return before === undefined ? metres : metres + metresBetween(before, point);
  }, 0);
};

export const longestWalkMetresOf = (paths: readonly SpotPath[], picture: StepPicture): number =>
  Math.max(0, ...paths.map((path) => walkedMetresOf(path, picture)));
