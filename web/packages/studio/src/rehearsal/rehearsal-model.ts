import type { SpotPath } from '@furria/studio/choreography-motion';
import { spotPathsOf } from '@furria/studio/choreography-motion';
import type { CountMark, TimelineRange } from '@furria/studio/music-timeline';
import {
  canPractise,
  countMarksOf,
  musicSegmentsOf,
  stepRangeOf,
} from '@furria/studio/music-timeline';
import type { FormationDot, FormationPoint } from '@furria/studio/rehearsal-formation';
import { formationAt, formationWayOf } from '@furria/studio/rehearsal-formation';
import { stageOrDefault } from '@furria/studio/stage-view';
import { stepNumberOf } from '@furria/studio/step-names';
import type { StepPicture } from '@furria/studio/step-pictures';
import { stepPicturesOf } from '@furria/studio/step-pictures';
import { spotExitOf } from '@furria/studio/step-walks';
import type { Studio, StudioStage, StudioStep } from '@furria/studio/studio-schemas';
import { countCellsOf } from '@furria/studio/studio-timing';
import { videoForStepOf } from '@furria/studio/studio-videos';

const COUNTS_PER_EIGHT = 8;
const SHORTEST_GAP_SECONDS = 0.5;

export interface StepEights {
  eights: number;
  rest: number;
}

export interface RehearsalVideo {
  videoId: number;
  name: string | null;
  source: string;
  poster: string;
  fromSeconds: number;
  toSeconds: number;
}

export type RehearsalExit =
  | { kind: 'walks'; way: readonly FormationPoint[]; window: TimelineRange }
  | { kind: 'switches'; way: readonly FormationPoint[] }
  | { kind: 'stays' };

export interface RehearsalNext {
  at: number;
  number: number | null;
}

export interface RehearsalStep {
  stepId: number;
  number: number;
  name: string;
  range: TimelineRange;
  partId: number | null;
  partName: string | null;
  eights: StepEights | null;
  dots: readonly FormationDot[];
  next: RehearsalNext;
  ownExit: RehearsalExit | null;
  video: RehearsalVideo | null;
}

export type RehearsalEntry =
  | { kind: 'part'; partId: number | null; name: string | null }
  | { kind: 'step'; step: RehearsalStep }
  | { kind: 'gap'; range: TimelineRange };

export interface RehearsalModel {
  stage: StudioStage;
  ownPlace: number | null;
  steps: readonly RehearsalStep[];
  entries: readonly RehearsalEntry[];
  end: readonly FormationDot[];
  countMarks: readonly CountMark[];
  danceEnd: number | null;
  videoCount: number;
  practisable: boolean;
}

interface TimedStep {
  step: StudioStep;
  range: TimelineRange;
}

interface FormationScene {
  paths: readonly SpotPath[];
  studio: Studio;
  stage: StudioStage;
  ownSpotId: number | null;
}

interface ScenePicture {
  picture: StepPicture;
  dots: readonly FormationDot[];
}

const STAYS: RehearsalExit = { kind: 'stays' };

export const stepEightsOf = (
  marks: readonly CountMark[],
  range: TimelineRange,
): StepEights | null => {
  const beats = countCellsOf(marks, range).length;

  return beats === 0
    ? null
    : { eights: Math.floor(beats / COUNTS_PER_EIGHT), rest: beats % COUNTS_PER_EIGHT };
};

export const danceGapsOf = (ranges: readonly TimelineRange[]): TimelineRange[] =>
  ranges.flatMap((range, index) => {
    const start = index === 0 ? 0 : (ranges[index - 1]?.end ?? 0);

    return range.start - start >= SHORTEST_GAP_SECONDS ? [{ start, end: range.start }] : [];
  });

const timedStepsOf = (steps: readonly StudioStep[]): TimedStep[] =>
  steps
    .flatMap((step) => {
      const range = stepRangeOf(step);

      return range === null ? [] : [{ step, range }];
    })
    .toSorted((left, right) => left.range.start - right.range.start);

const ownDotOf = (dots: readonly FormationDot[]): FormationDot | null =>
  dots.find((dot) => dot.own) ?? null;

const switchWayOf = (from: readonly FormationDot[], to: readonly FormationDot[]): RehearsalExit => {
  const before = ownDotOf(from);
  const after = ownDotOf(to);

  return before === null || after === null
    ? STAYS
    : {
        kind: 'switches',
        way: [
          { x: before.x, y: before.y },
          { x: after.x, y: after.y },
        ],
      };
};

const ownExitOf = (
  scene: FormationScene,
  current: ScenePicture,
  next: ScenePicture,
): RehearsalExit | null => {
  const path = scene.paths.find((candidate) => candidate.spotId === scene.ownSpotId);
  if (path === undefined || ownDotOf(current.dots) === null) {
    return null;
  }

  const exit = spotExitOf(path.keyframes, next.picture);

  switch (exit.kind) {
    case 'walks':
      return {
        kind: 'walks',
        way: formationWayOf(path, exit.window, scene.stage),
        window: exit.window,
      };
    case 'switches':
      return switchWayOf(current.dots, next.dots);
    case 'stays':
      return STAYS;
  }
};

const videoOf = (studio: Studio, range: TimelineRange): RehearsalVideo | null => {
  const video = videoForStepOf(studio.videos, range);

  if (video === null) {
    return null;
  }

  const start = video.startSeconds ?? 0;

  return {
    videoId: video.videoId,
    name: video.name,
    source: video.urls.compact,
    poster: video.urls.poster,
    fromSeconds: Math.max(0, range.start - start),
    toSeconds: range.end - start,
  };
};

const formationOf = (scene: FormationScene, seconds: number): FormationDot[] =>
  formationAt(scene.paths, scene.studio.spots, scene.stage, seconds, scene.ownSpotId);

const scenePicturesOf = (scene: FormationScene, timed: readonly TimedStep[]): ScenePicture[] =>
  stepPicturesOf(timed.map(({ step, range }) => ({ stepId: step.stepId, range }))).map(
    (picture) => ({ picture, dots: formationOf(scene, picture.at) }),
  );

const nextOf = (studio: Studio, picture: StepPicture): RehearsalNext => ({
  at: picture.at,
  number: picture.stepId === null ? null : stepNumberOf(studio.steps, picture.stepId),
});

const rehearsalStepsOf = (
  scene: FormationScene,
  timed: readonly TimedStep[],
  pictures: readonly ScenePicture[],
  marks: readonly CountMark[],
): RehearsalStep[] => {
  const { studio } = scene;

  return timed.flatMap(({ step, range }, index) => {
    const current = pictures[index];
    const next = pictures[index + 1];
    if (current === undefined || next === undefined) {
      return [];
    }

    const part = studio.parts.find((candidate) => candidate.stepIds.includes(step.stepId));

    return [
      {
        stepId: step.stepId,
        number: stepNumberOf(studio.steps, step.stepId),
        name: step.name,
        range,
        partId: part?.partId ?? null,
        partName: part?.name ?? null,
        eights: stepEightsOf(marks, range),
        dots: current.dots,
        next: nextOf(studio, next.picture),
        ownExit: ownExitOf(scene, current, next),
        video: videoOf(studio, range),
      },
    ];
  });
};

const entriesOf = (steps: readonly RehearsalStep[]): RehearsalEntry[] => {
  const gaps = danceGapsOf(steps.map((step) => step.range));
  let partId: number | null = null;

  return steps.flatMap((step): RehearsalEntry[] => {
    const gap = gaps.find((candidate) => candidate.end === step.range.start);
    const gapEntry: RehearsalEntry[] = gap === undefined ? [] : [{ kind: 'gap', range: gap }];
    const partEntry: RehearsalEntry[] =
      step.partId === partId ? [] : [{ kind: 'part', partId: step.partId, name: step.partName }];
    partId = step.partId;

    return [...gapEntry, ...partEntry, { kind: 'step', step }];
  });
};

export const rehearsalModelOf = (studio: Studio, viewerId: number | null): RehearsalModel => {
  const segments = musicSegmentsOf(studio);
  const stage = stageOrDefault(studio.stage);
  const ownSpot =
    viewerId === null ? undefined : studio.spots.find((spot) => spot.person?.personId === viewerId);
  const scene: FormationScene = {
    paths: spotPathsOf(studio.choreography, segments),
    studio,
    stage,
    ownSpotId: ownSpot?.spotId ?? null,
  };
  const timed = timedStepsOf(studio.steps);
  const pictures = scenePicturesOf(scene, timed);
  const countMarks = countMarksOf(segments);
  const steps = rehearsalStepsOf(scene, timed, pictures, countMarks);

  return {
    stage,
    ownPlace: ownSpot?.number ?? null,
    steps,
    entries: entriesOf(steps),
    end: pictures.at(-1)?.dots ?? [],
    countMarks,
    danceEnd: steps.at(-1)?.range.end ?? null,
    videoCount: studio.videos.filter((video) => video.startSeconds !== null).length,
    practisable: canPractise(studio),
  };
};
