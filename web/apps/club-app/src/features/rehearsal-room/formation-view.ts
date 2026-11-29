import type { SpotPath, StagePoint } from '@furria/studio/choreography-motion';
import { poseAt } from '@furria/studio/choreography-motion';
import type { StageDot, StageScene, ViewShare } from '@furria/studio/practice-stage';
import { stageDotsAt, viewShareOf } from '@furria/studio/practice-stage';
import { stepNumberOf } from '@furria/studio/step-names';
import type { PictureMoves, PictureStep, StepPicture } from '@furria/studio/step-pictures';
import { pictureFormationOf, stepPicturesOf } from '@furria/studio/step-pictures';
import type { StudioSpot, StudioStage, StudioStep } from '@furria/studio/studio-schemas';
import { stepTitleOf } from '@furria/studio/timeline-step-copy';
import type { KkRehearsalEditorStillState } from '@furria/ui/KkRehearsalEditor';
import { OPENING, stillLabelOf, stillTextOf } from './edit-copy';
import { lineStepsOf } from './edit-view';

const WAY_SAMPLES = 12;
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
      title: step === undefined || number === null ? OPENING : stepTitleOf(number, step.name),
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

const sampledWayOf = (path: SpotPath, from: number, to: number, stage: StudioStage): ViewShare[] =>
  Array.from({ length: WAY_SAMPLES + 1 }, (_, index) => {
    const pose = poseAt(path, from + ((to - from) * index) / WAY_SAMPLES);

    return pose === null ? null : viewShareOf(pose.position, stage);
  }).filter((point) => point !== null);

export const formationWaysOf = (
  paths: readonly SpotPath[],
  picture: StepPicture,
  wayStart: ReadonlyMap<number, StagePoint>,
  moves: PictureMoves | null,
  stage: StudioStage,
): FormationWay[] => {
  const from = picture.wayStart;

  if (from === null) {
    return [];
  }

  return paths.flatMap((path) => {
    const start = wayStart.get(path.spotId);
    const moved = moves?.get(path.spotId);
    const points =
      moved === undefined || start === undefined
        ? sampledWayOf(path, from, picture.at, stage)
        : [viewShareOf(start, stage), viewShareOf(moved, stage)];

    return isStill(points) ? [] : [{ key: String(path.spotId), points }];
  });
};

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
    key: entry.picture.stepId === null ? 'opening' : String(entry.picture.stepId),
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
